import { useEffect, useState, useCallback, useRef, type DragEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppShell, Group, Button, Title, Loader, Center, Tooltip, ActionIcon } from '@mantine/core';
import { IconDeviceFloppy, IconPlayerPlay, IconArrowLeft, IconArrowBackUp, IconArrowForwardUp, IconSettings, IconDownload, IconUpload } from '@tabler/icons-react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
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
import { PropertiesInspector } from '../components/GraphEditor/PropertiesInspector';
import { QuestMetadataEditor } from '../components/QuestMetadataEditor';
import { useHistoryState } from '../hooks/useHistoryState';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';

// Use timestamp + random for unique IDs that persist across hot reloads
const getNodeId = () => `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

interface GraphState {
  nodes: Node[];
  edges: Edge[];
}

const EditorContent = () => {
  const { questId } = useParams<{ questId: string }>();
  const navigate = useNavigate();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  
  const [quest, setQuest] = useState<QuestDefinition | null>(null);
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
  const [initialState, setInitialState] = useState<string>('');
  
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

  const initializeNewQuest = () => {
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

    // Set initial state for unsaved changes tracking
    setInitialState(
      JSON.stringify({
        nodes: [initialNode],
        edges: [],
        metadata,
      })
    );
    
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
  }, [setGraphState]);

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
            <Button
              variant="subtle"
              leftSection={<IconArrowLeft size={16} />}
              onClick={() => navigate('/')}
            >
              Back
            </Button>
            <Title order={4}>{quest?.metadata?.title || 'Untitled Quest'}</Title>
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
            <Tooltip label="Export Quest">
              <ActionIcon
                variant="subtle"
                color="blue"
                size="lg"
                onClick={handleExport}
              >
                <IconDownload size={18} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Import Quest">
              <ActionIcon
                variant="subtle"
                color="violet"
                size="lg"
                onClick={handleImport}
              >
                <IconUpload size={18} />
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
        <div ref={reactFlowWrapper} style={{ width: '100%', height: 'calc(100vh - 60px)' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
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
              variant="dots"
            />
            <Controls />
            <MiniMap nodeColor="#d4af37" maskColor="rgba(0, 0, 0, 0.6)" />
          </ReactFlow>
        </div>
      </AppShell.Main>

      <AppShell.Aside>
        <PropertiesInspector
          selectedNode={selectedNode}
          onUpdateNode={handleUpdateNode}
          onDeleteNode={handleDeleteNode}
        />
      </AppShell.Aside>

      <QuestMetadataEditor
        opened={metadataEditorOpened}
        onClose={() => setMetadataEditorOpened(false)}
        metadata={quest?.metadata || null}
        onSave={handleMetadataSave}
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
