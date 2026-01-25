import { useEffect, useState, useCallback, useRef, type DragEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppShell, Group, Button, Title, Loader, Center } from '@mantine/core';
import { IconDeviceFloppy, IconPlayerPlay, IconArrowLeft } from '@tabler/icons-react';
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

let nodeId = 0;
const getNodeId = () => `node_${nodeId++}`;

const EditorContent = () => {
  const { questId } = useParams<{ questId: string }>();
  const navigate = useNavigate();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  
  const [quest, setQuest] = useState<QuestDefinition | null>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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
      
      setNodes(response.data.nodes as unknown as Node[] || []);
      setEdges(response.data.edges as unknown as Edge[] || []);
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

    setNodes([initialNode]);
    setEdges([]);
    setQuest({
      id: 'new',
      nodes: [initialNode as any],
      edges: [],
      metadata: {
        title: 'New Quest',
        description: '',
        category: '',
        type: 'STATIC',
        isDraft: true,
      },
    });
    setLoading(false);
  };

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const edge: Edge = {
        ...connection,
        id: `edge_${Date.now()}`,
        type: 'smoothstep',
        animated: true,
      };
      setEdges((eds) => addEdge(edge, eds));
    },
    []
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

      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition]
  );

  const onDragStart = useCallback((event: DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  }, []);

  const handleUpdateNode = useCallback((nodeId: string, data: any) => {
    setNodes((nds) =>
      nds.map((node) => (node.id === nodeId ? { ...node, data } : node))
    );
    
    // Update selected node to reflect changes
    setSelectedNode((current) =>
      current?.id === nodeId ? { ...current, data } : current
    );
  }, []);

  const handleDeleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedNode(null);
  }, []);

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
            snapGrid={[15, 15]}
          >
            <Background color="#2a2a2a" gap={20} />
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
