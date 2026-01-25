import { useEffect, useState, useCallback, useRef, type DragEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppShell, Group, Button, Title, Loader, Center, Tooltip, Badge } from '@mantine/core';
import { IconPlayerPlay, IconArrowBackUp, IconArrowForwardUp, IconSettings, IconDownload, IconUpload, IconAlertTriangle } from '@tabler/icons-react';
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
import { convertCustomNPCsQuest, convertBetterQuestingQuest } from '../utils/questConverters';
import { FileMenu } from '../components/GraphEditor/FileMenu';
import { QuestNameOverlay } from '../components/GraphEditor/QuestNameOverlay';
import { QuestMetadataEditor } from '../components/QuestMetadataEditor';
import { useHistoryState } from '../hooks/useHistoryState';
import { validateQuest } from '../utils/questValidation';
import { QuestSimulator } from '../components/GraphEditor/QuestSimulator';

// Use timestamp + random for unique IDs that persist across hot reloads
const getNodeId = () => `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

interface GraphState {
  nodes: Node[];
  edges: Edge[];
}

// Track initialization to prevent duplicate notifications in StrictMode
const examplesInitialized = { current: false };

interface QuestCollectionItem {
  id: string;
  title: string;
  metadata: Record<string, unknown>;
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
  const [questLines, setQuestLines] = useState<Array<{id: string; title: string; description?: string; questIds: string[]; sequential?: boolean}>>([]);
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
  const [metadataEditorOpened, setMetadataEditorOpened] = useState(false);
  const [propertiesModalOpened, setPropertiesModalOpened] = useState(false);
  const [simulatorOpened, setSimulatorOpened] = useState(false);
  const [initialState, setInitialState] = useState<string>('');
  const [justSwitchedQuest, setJustSwitchedQuest] = useState(false);
  
  const nodes = graphState.nodes;
  const edges = graphState.edges;

  // Track unsaved changes by comparing current state to initial
  const currentState = JSON.stringify({ nodes, edges, metadata: quest?.metadata });
  const hasUnsavedChanges = currentState !== initialState && !loading && !justSwitchedQuest;

  // Validate quest
  const validation = validateQuest(nodes, edges);

  const loadQuest = useCallback(async () => {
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
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to load quest',
        color: 'red',
      });
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [questId, resetHistory, navigate]);

  const initializeNewQuest = useCallback(async () => {
    // Prevent duplicate initialization in React StrictMode
    if (examplesInitialized.current) {
      return;
    }
    examplesInitialized.current = true;

    // Load all example quests by default
    const exampleFiles = [
      { file: 'tutorial_first_steps.json', id: 'tutorial' },
      { file: 'daily_wolf_hunt.json', id: 'daily' },
      { file: 'dungeon_crypts_descent.json', id: 'dungeon' },
      { file: 'event_merchant_rescue.json', id: 'event' },
      { file: 'timed_urgent_delivery.json', id: 'timed' },
      { file: 'escort_merchant_caravan.json', id: 'escort' },
      { file: 'reputation_champion_gondor.json', id: 'reputation' },
      { file: 'raid_moria_depths.json', id: 'raid' },
      { file: 'npc_dialog_innkeeper.json', id: 'dialog' },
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
        nodes: firstQuest.nodes as unknown as QuestDefinition['nodes'],
        edges: firstQuest.edges as unknown as QuestDefinition['edges'],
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

      // Create sample quest lines
      setQuestLines([
        {
          id: 'questline_tutorial',
          title: 'Getting Started',
          description: 'Learn the basics of questing and adventuring',
          questIds: ['tutorial', 'daily'],
          sequential: true,
        },
        {
          id: 'questline_adventures',
          title: 'Epic Adventures',
          description: 'Take on challenging dungeons and events',
          questIds: ['dungeon', 'event'],
          sequential: false,
        },
      ]);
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
        nodes: [initialNode] as unknown as QuestDefinition['nodes'],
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
  }, [resetHistory]);

  // Load quest on mount or when questId changes
  useEffect(() => {
    if (questId && questId !== 'new') {
      loadQuest();
    } else {
      initializeNewQuest();
    }
  }, [questId, loadQuest, initializeNewQuest]);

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

  const handleUpdateNode = useCallback((nodeId: string, data: Record<string, unknown>) => {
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
      nodes: [initialNode] as unknown as QuestDefinition['nodes'],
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





  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content);
          
          // Format detection and conversion
          let importedNodes = [];
          let importedEdges = [];
          let importedMetadata = null;

          if (data.nodes && data.edges) {
            // Native HyQuest format
            importedNodes = data.nodes;
            importedEdges = data.edges;
            importedMetadata = data.metadata;
          } else if (data.questID !== undefined && data.tasks) {
            // Likely Better Questing
            const converted = convertBetterQuestingQuest(data);
            importedNodes = converted.nodes;
            importedEdges = converted.edges;
            importedMetadata = converted.metadata;
            notifications.show({ title: 'Converted', message: 'Detected BetterQuesting format', color: 'blue' });
          } else if (data.Id !== undefined && data.Type !== undefined) {
             // Likely CustomNPCs
             const converted = convertCustomNPCsQuest(data);
             importedNodes = converted.nodes;
             importedEdges = converted.edges;
             importedMetadata = converted.metadata;
             notifications.show({ title: 'Converted', message: 'Detected CustomNPCs format', color: 'blue' });
          } else if (data.quest?.nodes) {
            // Wrapped HyQuest export
            importedNodes = data.quest.nodes;
            importedEdges = data.quest.edges;
            importedMetadata = data.quest.metadata;
          } else {
            throw new Error('Unknown Quest Format');
          }
            
          resetHistory({
            nodes: importedNodes,
            edges: importedEdges
          });
          
          if (importedMetadata) {
            setQuest(prev => prev ? { ...prev, metadata: importedMetadata } : null);
          }

          notifications.show({
            title: 'Import Successful',
            message: 'Quest data loaded.',
            color: 'green',
          });
        } catch {
          notifications.show({
            title: 'Import Failed',
            message: 'Invalid JSON or unsupported format',
            color: 'red',
          });
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleExport = () => {
    // Validate quest before export
    const validation = validateQuest(nodes, edges);
    
    if (!validation.isValid) {
      notifications.show({
        title: 'Export Error',
        message: `Cannot export: ${validation.errors.join(', ')}`,
        color: 'red',
      });
      return;
    }
    
    if (validation.warnings.length > 0) {
      const proceed = confirm(
        `Quest has warnings:\n\n${validation.warnings.join('\n')}\n\nExport anyway?`
      );
      if (!proceed) return;
    }
    
    const data = JSON.stringify({
      quest: {
        nodes,
        edges,
        metadata: quest?.metadata
      }
    }, null, 2);
    
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${quest?.metadata?.title || 'quest'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    notifications.show({
      title: 'Export Successful',
      message: 'Quest exported successfully',
      color: 'green',
    });
  };

  const handleTest = () => {
    setSimulatorOpened(true);
  };

  const handleQuestSwitch = useCallback((questId: string) => {
    const questToLoad = questCollection.find(q => q.id === questId);
    if (!questToLoad) return;

    // Set flag to prevent unsaved changes detection during switch
    setJustSwitchedQuest(true);
    setCurrentQuestId(questId);
    
    // Update all state in batch
    const newInitialState = JSON.stringify({
      nodes: questToLoad.nodes,
      edges: questToLoad.edges,
      metadata: questToLoad.metadata,
    });
    
    resetHistory({
      nodes: questToLoad.nodes,
      edges: questToLoad.edges,
    });
    
    setQuest({
      id: questToLoad.id,
      nodes: questToLoad.nodes as unknown as QuestDefinition['nodes'],
      edges: questToLoad.edges as unknown as QuestDefinition['edges'],
      metadata: questToLoad.metadata,
    });
    
    setInitialState(newInitialState);

    // Reset flag after a short delay to ensure all state updates complete
    setTimeout(() => {
      setJustSwitchedQuest(false);
    }, 100);

    notifications.show({
      title: 'Quest Loaded',
      message: `Now viewing: ${questToLoad.title}`,
      color: 'blue',
      autoClose: 2000,
    });
  }, [questCollection, resetHistory]);

  const handleMetadataSave = (metadata: QuestDefinition['metadata']) => {
    setQuest((prev) => (prev ? { ...prev, metadata } : null));
  };

  const handleQuestLineUpdate = (updatedQuestLine: { id: string; title: string; description?: string; questIds: string[]; sequential?: boolean }) => {
    setQuestLines((prev) =>
      prev.map((ql) => (ql.id === updatedQuestLine.id ? updatedQuestLine : ql))
    );
    notifications.show({
      title: 'Quest Line Updated',
      message: `${updatedQuestLine.title} has been updated`,
      color: 'green',
    });
  };

  // Disabled: Allow free switching between quests without prompts
  // useUnsavedChanges({
  //   when: hasUnsavedChanges,
  //   onSave: handleExport,
  // });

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
            {validation.warnings.length > 0 && (
              <Tooltip label={validation.warnings.join('\n')} multiline w={300}>
                <Badge
                  color="yellow"
                  variant="filled"
                  leftSection={<IconAlertTriangle size={12} />}
                  style={{ cursor: 'pointer' }}
                >
                  {validation.warnings.length} Warning{validation.warnings.length > 1 ? 's' : ''}
                </Badge>
              </Tooltip>
            )}
          </Group>
          <Group>
            <Button
              leftSection={<IconArrowBackUp size={16} />}
              variant="subtle"
              color="gray"
              size="compact-sm"
              onClick={undo}
              disabled={!canUndo}
            >
              Undo
            </Button>
            <Button
              leftSection={<IconArrowForwardUp size={16} />}
              variant="subtle"
              color="gray"
              size="compact-sm"
              onClick={redo}
              disabled={!canRedo}
            >
              Redo
            </Button>
            <Button
              leftSection={<IconUpload size={16} />}
              variant="subtle"
              color="gray"
              size="compact-sm"
              onClick={handleImport}
            >
              Import
            </Button>
            <Button
              leftSection={<IconSettings size={16} />}
              variant="subtle"
              color="gold"
              size="compact-sm"
              onClick={() => setMetadataEditorOpened(true)}
            >
              Settings
            </Button>
            <Button
              leftSection={<IconPlayerPlay size={16} />}
              variant="light"
              color="blue"
              onClick={handleTest}
            >
              Test
            </Button>
            <Button
              leftSection={<IconDownload size={16} />}
              color="gold"
              onClick={handleExport}
            >
              Export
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
            metadata: q.metadata,
          }))}
          currentQuestId={currentQuestId}
          onQuestSwitch={handleQuestSwitch}
          questLines={questLines}
          onQuestLineUpdate={handleQuestLineUpdate}
        />
      </AppShell.Aside>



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

      <QuestSimulator
        opened={simulatorOpened}
        onClose={() => setSimulatorOpened(false)}
        nodes={nodes}
        edges={edges}
        questTitle={quest?.metadata?.title}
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
