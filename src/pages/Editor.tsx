import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppShell, Group, Button, Title, Text, Loader, Center } from '@mantine/core';
import { IconDeviceFloppy, IconPlayerPlay, IconArrowLeft } from '@tabler/icons-react';
import { ReactFlow, Background, Controls, MiniMap, Node, Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { notifications } from '@mantine/notifications';
import { apiClient } from '../api/client';
import { QuestDefinition } from '../api/generated';

export const Editor = () => {
  const { questId } = useParams<{ questId: string }>();
  const navigate = useNavigate();
  const [quest, setQuest] = useState<QuestDefinition | null>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (questId && questId !== 'new') {
      loadQuest();
    } else {
      // Create new quest
      initializeNewQuest();
    }
  }, [questId]);

  const loadQuest = async () => {
    try {
      setLoading(true);
      const response = await apiClient.questsQuestIdGet(questId!);
      setQuest(response.data);
      
      // Convert quest data to React Flow format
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
    // Create initial quest root node
    const initialNode: Node = {
      id: 'root',
      type: 'questRoot',
      position: { x: 250, y: 100 },
      data: { label: 'New Quest', config: {} },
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
        // Create new quest
        await apiClient.questsPost({
          id: `quest_${Date.now()}`,
          title: quest.metadata?.title || 'New Quest',
          type: 'STATIC',
        });
      } else {
        // Update existing quest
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
    <AppShell header={{ height: 60 }} padding={0}>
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

      <AppShell.Main>
        <div style={{ width: '100%', height: 'calc(100vh - 60px)' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={(changes) => {
              // Handle node changes
              console.log('Nodes changed:', changes);
            }}
            onEdgesChange={(changes) => {
              // Handle edge changes
              console.log('Edges changed:', changes);
            }}
            fitView
          >
            <Background color="#2a2a2a" gap={20} />
            <Controls />
            <MiniMap nodeColor="#d4af37" maskColor="rgba(0, 0, 0, 0.6)" />
          </ReactFlow>
        </div>
      </AppShell.Main>
    </AppShell>
  );
};
