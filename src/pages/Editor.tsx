import { useEffect, useState, useCallback, useRef, type DragEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppShell, Group, Button, Title, Loader, Center, Tooltip, ActionIcon } from '@mantine/core';
import { IconDeviceFloppy, IconPlayerPlay, IconArrowBackUp, IconArrowForwardUp, IconSettings } from '@tabler/icons-react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type Node,
  type Edge,
  type Connection,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type NodeChange,
  type EdgeChange,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { notifications } from '@mantine/notifications';
import { apiClient } from '../api/client';
import type { QuestDefinition } from '../api/generated';
import { nodeTypes } from '../components/GraphEditor';
import { NodePalette } from '../components/GraphEditor/NodePalette';
import { QuestHierarchyPanel } from '../components/GraphEditor/QuestHierarchyPanel';
import { NodePropertiesModal } from '../components/GraphEditor/NodePropertiesModal';
import { GlobalQuestView } from '../components/GraphEditor/GlobalQuestView';
import { FileMenu } from '../components/GraphEditor/FileMenu';
import { QuestNameOverlay } from '../components/GraphEditor/QuestNameOverlay';
import { QuestMetadataEditor } from '../components/QuestMetadataEditor';
import { useHistoryState } from '../hooks/useHistoryState';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';

// Use timestamp + random for unique IDs that persist across hot reloads
const getNodeId = () => `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

interface GraphState {
  nodes: Node[];
  edges: Edge[];
}

interface QuestCollectionItem {
  id: string;
  title: string;
  metadata: any;
  nodes: Node[];
  edges: Edge[];
}

const EditorContent = () => {
  const { questId } = useParams<{ questId: string }>();
  const navigate = useNavigate();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  
  const [quest, setQuest] = useState<QuestDefinition | null>(null);
  const [questCollection, setQuestCollection] = useState<QuestCollectionItem[]>([]);
  const [currentQuestId, setCurrentQuestId] = useState<string>('');
  const {
    state: graphState,
    setState: setGraphState,
    undo,
    redo,
    canUndo,
    canRedo,
    resetHistory,
  } = useHistoryState<GraphState>({ nodes: [], edges: [] });
  
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [metadataEditorOpened, setMetadataEditorOpened] = useState(false);
  const [propertiesModalOpened, setPropertiesModalOpened] = useState(false);
  const [globalViewOpened, setGlobalViewOpened] = useState(false);
  const [initialState, setInitialState] = useState<string>('');
  const [justSwitchedQuest, setJustSwitchedQuest] = useState(false);
  
  const nodes = graphState.nodes;
  const edges = graphState.edges;

  // Track unsaved changes by comparing current state to initial
  const currentState = JSON.stringify({ nodes, edges, metadata: quest?.metadata });
  const hasUnsavedChanges = currentState !== initialState && !loading;

  useEffect(() => {
    if (questId && questId !== 'new') {
      loadQuest();
    } else {
      initializeNewQuest();
    }
  }, [questId]);

  const loadQuest = async () => {
    try {
      setLoading(true);
      const response = await apiClient.questsQuestIdGet(questId!);
      setQuest(response.data);
      
      const loadedNodes = response.data.nodes as unknown as Node[] || [];
      const loadedEdges = response.data.edges as unknown as Edge[] || [];
      
      resetHistory({ nodes: loadedNodes, edges: loadedEdges });
      
      // Set initial state for unsaved changes tracking
      setInitialState(
        JSON.stringify({
          nodes: loadedNodes,
          edges: loadedEdges,
          metadata: response.data.metadata,
        })
      );
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load quest',
        color: 'red',
      });
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const initializeNewQuest = async () => {
    // Load all example quests by default
    const exampleFiles = [
      { file: 'tutorial_first_steps.json', id: 'tutorial' },
      { file: 'daily_wolf_hunt.json', id: 'daily' },
      { file: 'dungeon_crypts_descent.json', id: 'dungeon' },
      { file: 'event_merchant_rescue.json', id: 'event' },
    ];

    const loadedQuests: QuestCollectionItem[] = [];
    
    for (const { file, id } of exampleFiles) {
      try {
        const response = await fetch(`/examples/${file}`);
        const data = await response.json();
        
        if (data.quest) {
          loadedQuests.push({
            id,
            title: data.quest.metadata?.title || file.replace('.json', ''),
            metadata: data.quest.metadata,
            nodes: data.quest.nodes || [],
            edges: data.quest.edges || [],
          });
        }
      } catch (error) {
        console.warn(`Could not load ${file}:`, error);
      }
    }

    // Set the quest collection
    setQuestCollection(loadedQuests);

    // Load the first quest (tutorial) as the active quest
    if (loadedQuests.length > 0) {
      const firstQuest = loadedQuests[0];
      setCurrentQuestId(firstQuest.id);
      
      resetHistory({
        nodes: firstQuest.nodes,
        edges: firstQuest.edges,
      });
      
      setQuest({
        id: firstQuest.id,
        nodes: firstQuest.nodes as any,
        edges: firstQuest.edges as any,
        metadata: firstQuest.metadata,
      });
      
      setInitialState(
        JSON.stringify({
          nodes: firstQuest.nodes,
          edges: firstQuest.edges,
          metadata: firstQuest.metadata,
        })
      );

      notifications.show({
        title: 'Examples Loaded! 🎉',
        message: `${loadedQuests.length} example quests loaded. Switch between them in the right panel.`,
        color: 'green',
        autoClose: 5000,
      });
    } else {
      // Fallback to empty quest if no examples loaded
      const initialNode: Node = {
        id: 'root',
        type: 'questRoot',
        position: { x: 250, y: 100 },
        data: { label: 'New Quest', config: { frequency: 'ONCE', cooldown: 0 } },
      };

      const metadata = {
        title: 'New Quest',
        description: '',
        category: '',
        type: 'STATIC',
        isDraft: true,
      };

      resetHistory({ nodes: [initialNode], edges: [] });
      setQuest({
        id: 'new',
        nodes: [initialNode as any],
        edges: [],
        metadata,
      });

      setInitialState(
        JSON.stringify({
          nodes: [initialNode],
          edges: [],
          metadata,
        })
      );
    }
    
    setLoading(false);
  };

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setGraphState((prev) => ({
        ...prev,
        nodes: applyNodeChanges(changes, prev.nodes),
      }));
    },
    [setGraphState]
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setGraphState((prev) => ({
        ...prev,
        edges: applyEdgeChanges(changes, prev.edges),
      }));
    },
    [setGraphState]
  );

  const onEdgesDelete = useCallback(
    (edgesToDelete: Edge[]) => {
      setGraphState((prev) => ({
        ...prev,
        edges: prev.edges.filter(
          (edge) => !edgesToDelete.some((e) => e.id === edge.id)
        ),
      }));
    },
    [setGraphState]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const edge: Edge = {
        ...connection,
        id: `edge_${Date.now()}`,
        type: 'smoothstep',
        animated: true,
      };
      setGraphState((prev) => ({
        ...prev,
        edges: addEdge(edge, prev.edges),
      }));
    },
    [setGraphState]
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setPropertiesModalOpened(true);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (!type || !reactFlowWrapper.current) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: getNodeId(),
        type,
        position,
        data: { 
          label: `New ${type}`,
          config: {},
        },
      };

      setGraphState((prev) => ({
        ...prev,
        nodes: [...prev.nodes, newNode],
      }));
    },
    [screenToFlowPosition, setGraphState]
  );

  const onDragStart = useCallback((event: DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  }, []);

  const handleUpdateNode = useCallback((nodeId: string, data: any) => {
    setGraphState((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node) =>
        node.id === nodeId ? { ...node, data } : node
      ),
    }));
    
    // Update selected node to reflect changes
    setSelectedNode((current) =>
      current?.id === nodeId ? { ...current, data } : current
    );
  }, [setGraphState]);

  const handleDeleteNode = useCallback((nodeId: string) => {
    setGraphState((prev) => ({
      nodes: prev.nodes.filter((node) => node.id !== nodeId),
      edges: prev.edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId),
    }));
    setSelectedNode(null);
    setPropertiesModalOpened(false);
  }, [setGraphState]);

  const handleNewQuest = useCallback(() => {
    if (hasUnsavedChanges) {
      if (!confirm('You have unsaved changes. Create a new quest anyway?')) {
        return;
      }
    }
    
    const initialNode: Node = {
      id: 'root',
      type: 'questRoot',
      position: { x: 250, y: 100 },
      data: { label: 'New Quest', config: { frequency: 'ONCE', cooldown: 0 } },
    };

    const metadata = {
      title: 'New Quest',
      description: '',
      category: '',
      type: 'STATIC',
      isDraft: true,
    };

    resetHistory({ nodes: [initialNode], edges: [] });
    setQuest({
      id: 'new',
      nodes: [initialNode as any],
      edges: [],
      metadata,
    });

    setInitialState(
      JSON.stringify({
        nodes: [initialNode],
        edges: [],
        metadata,
      })
    );
    
    notifications.show({
      title: 'New Quest Created',
      message: 'Starting with a fresh quest',
      color: 'green',
    });
  }, [hasUnsavedChanges, resetHistory]);

  const handleExport = useCallback(() => {
    const exportData = {
      version: '1.0',
      quest: {
        metadata: quest?.metadata || {},
        nodes,
        edges,
      },
      exportedAt: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quest_${quest?.id || 'untitled'}_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    notifications.show({
      title: 'Export Successful',
      message: 'Quest exported to JSON file',
      color: 'green',
    });
  }, [nodes, edges, quest]);

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = async (e: any) => {
      const file = e.target?.files?.[0];
      if (!file) return;
      
      try {
        const text = await file.text();
        const importData = JSON.parse(text);
        
        if (importData.quest) {
          setGraphState({
            nodes: importData.quest.nodes || [],
            edges: importData.quest.edges || [],
          });
          
          if (importData.quest.metadata && quest) {
            setQuest({ ...quest, metadata: importData.quest.metadata });
          }
          
          notifications.show({
            title: 'Import Successful',
            message: 'Quest loaded from file',
            color: 'green',
          });
        } else {
          throw new Error('Invalid quest file format');
        }
      } catch (error) {
        notifications.show({
          title: 'Import Failed',
          message: 'Could not load quest file',
          color: 'red',
        });
      }
    };
    input.click();
  }, [quest, setGraphState]);

  const handleSave = async () => {
    if (!quest) return;

    setSaving(true);
    try {
      const updatedQuest: QuestDefinition = {
        ...quest,
        nodes: nodes as any,
        edges: edges as any,
      };

      if (questId === 'new') {
        await apiClient.questsPost({
          id: `quest_${Date.now()}`,
          title: quest.metadata?.title || 'New Quest',
          type: 'STATIC',
        });
      } else {
        await apiClient.questsQuestIdPut(questId!, updatedQuest);
      }

      notifications.show({
        title: 'Success',
        message: 'Quest saved successfully',
        color: 'green',
      });

      // Update initial state after successful save
      setInitialState(
        JSON.stringify({ nodes, edges, metadata: quest.metadata })
      );
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to save quest',
        color: 'red',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    notifications.show({
      title: 'Test',
      message: 'Quest testing feature coming soon!',
      color: 'blue',
    });
  };

  const handleQuestSwitch = useCallback((questId: string) => {
    const questToLoad = questCollection.find(q => q.id === questId);
    if (!questToLoad) return;

    // Check for changes before allowing switch
    const currentStateBeforeSwitch = JSON.stringify({ nodes, edges, metadata: quest?.metadata });
    const hasChanges = currentStateBeforeSwitch !== initialState && !justSwitchedQuest;

    if (hasChanges) {
      if (!confirm('You have unsaved changes. Switch quest anyway?')) {
        return;
      }
    }

    setCurrentQuestId(questId);
    setJustSwitchedQuest(true);
    
    resetHistory({
      nodes: questToLoad.nodes,
      edges: questToLoad.edges,
    });
    
    setQuest({
      id: questToLoad.id,
      nodes: questToLoad.nodes as any,
      edges: questToLoad.edges as any,
      metadata: questToLoad.metadata,
    });
    
    // Update initial state immediately after setting quest
    const newInitialState = JSON.stringify({
      nodes: questToLoad.nodes,
      edges: questToLoad.edges,
      metadata: questToLoad.metadata,
    });
    setInitialState(newInitialState);

    // Reset the flag after a short delay
    setTimeout(() => setJustSwitchedQuest(false), 100);

    notifications.show({
      title: 'Quest Loaded',
      message: `Now viewing: ${questToLoad.title}`,
      color: 'blue',
    });
  }, [questCollection, nodes, edges, quest, initialState, justSwitchedQuest, resetHistory]);

  const handleAddNode = useCallback(() => {
    const newNode: Node = {
      id: getNodeId(),
      type: 'stage',
      position: { 
        x: 100 + Math.random() * 200, 
        y: 100 + Math.random() * 200 
      },
      data: { 
        label: 'New Stage',
        config: {},
      },
    };

    setGraphState((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));

    notifications.show({
      title: 'Node Added',
      message: 'New stage node added to canvas',
      color: 'green',
      autoClose: 2000,
    });
  }, [setGraphState]);

  const handleMetadataSave = (metadata: any) => {
    setQuest((prev) => (prev ? { ...prev, metadata } : null));
  };

  // Track unsaved changes with navigation blocker
  useUnsavedChanges({
    when: hasUnsavedChanges,
    onSave: handleSave,
  });

  if (loading) {
    return (
      <Center style={{ minHeight: '100vh' }}>
        <Loader color="gold" size="lg" />
      </Center>
    );
  }

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 280, breakpoint: 'sm' }}
      aside={{ width: 320, breakpoint: 'md' }}
      padding={0}
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Title order={4} c="gold">HyQuestUI</Title>
          </Group>
          <Group>
            <Tooltip label="Undo (Ctrl+Z)">
              <ActionIcon
                variant="subtle"
                color="gray"
                size="lg"
                onClick={undo}
                disabled={!canUndo}
              >
                <IconArrowBackUp size={18} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Redo (Ctrl+Y)">
              <ActionIcon
                variant="subtle"
                color="gray"
                size="lg"
                onClick={redo}
                disabled={!canRedo}
              >
                <IconArrowForwardUp size={18} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Quest Settings">
              <ActionIcon
                variant="subtle"
                color="gold"
                size="lg"
                onClick={() => setMetadataEditorOpened(true)}
              >
                <IconSettings size={18} />
              </ActionIcon>
            </Tooltip>
            <Button
              leftSection={<IconPlayerPlay size={16} />}
              variant="light"
              color="blue"
              onClick={handleTest}
            >
              Test
            </Button>
            <Button
              leftSection={<IconDeviceFloppy size={16} />}
              color="gold"
              loading={saving}
              onClick={handleSave}
            >
              Save
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <Title order={5} mb="md" c="gold">
          Node Palette
        </Title>
        <NodePalette onDragStart={onDragStart} />
      </AppShell.Navbar>

      <AppShell.Main>
        <FileMenu
          onNew={handleNewQuest}
          onImport={handleImport}
          onExport={handleExport}
          hasUnsavedChanges={hasUnsavedChanges}
        />
        <div ref={reactFlowWrapper} style={{ width: '100%', height: 'calc(100vh - 60px)', position: 'relative' }}>
          <QuestNameOverlay questName={quest?.metadata?.title || null} />
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onEdgesDelete={onEdgesDelete}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            fitView
            snapToGrid
            snapGrid={[20, 20]}
            defaultEdgeOptions={{
              type: 'smoothstep',
              animated: true,
            }}
          >
            <Background 
              color="#3a3a3a" 
              gap={20} 
              size={2}
              variant={BackgroundVariant.Dots}
            />
            <Controls />
            <MiniMap nodeColor="#d4af37" maskColor="rgba(0, 0, 0, 0.6)" />
          </ReactFlow>
        </div>
      </AppShell.Main>

      <AppShell.Aside>
        <QuestHierarchyPanel
          nodes={nodes}
          edges={edges}
          onNodeSelect={(nodeId) => {
            const node = nodes.find(n => n.id === nodeId);
            if (node) {
              setSelectedNode(node);
              setPropertiesModalOpened(true);
            }
          }}
          questCollection={questCollection.map(q => ({
            id: q.id,
            title: q.title,
            nodeCount: q.nodes.length,
          }))}
          currentQuestId={currentQuestId}
          onQuestSwitch={handleQuestSwitch}
          onAddNode={handleAddNode}
          onShowGlobalView={() => setGlobalViewOpened(true)}
        />
      </AppShell.Aside>

      <GlobalQuestView 
        opened={globalViewOpened}
        onClose={() => setGlobalViewOpened(false)}
        quests={questCollection}
        currentQuestId={currentQuestId}
        onSelectQuest={handleQuestSwitch}
      />

      <QuestMetadataEditor
        opened={metadataEditorOpened}
        onClose={() => setMetadataEditorOpened(false)}
        metadata={quest?.metadata || null}
        onSave={handleMetadataSave}
      />

      <NodePropertiesModal
        opened={propertiesModalOpened}
        onClose={() => setPropertiesModalOpened(false)}
        node={selectedNode}
        onUpdate={handleUpdateNode}
        onDelete={handleDeleteNode}
      />
    </AppShell>
  );
};

export const Editor = () => {
  return (
    <ReactFlowProvider>
      <EditorContent />
    </ReactFlowProvider>
  );
};
