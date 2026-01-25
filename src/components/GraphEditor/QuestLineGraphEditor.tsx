import { useCallback, useState, useRef } from 'react';
import { Modal, Stack, Group, Button, Text, TextInput, Switch, Badge } from '@mantine/core';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type Node,
  type Edge,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type NodeChange,
  type EdgeChange,
  type Connection,
  ReactFlowProvider,
  Handle,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { IconDeviceFloppy, IconX } from '@tabler/icons-react';
import type { QuestLineItem } from '../../types/questLine';

interface QuestCollectionItem {
  id: string;
  title: string;
  nodeCount: number;
  metadata?: Record<string, unknown>;
}

interface QuestLineGraphEditorProps {
  questLine: QuestLineItem | null;
  questCollection: QuestCollectionItem[];
  opened: boolean;
  onClose: () => void;
  onSave?: (questLine: QuestLineItem) => void;
}

// Custom node component for quest nodes in the quest line graph
const QuestLineNodeComponent = ({ data }: { data: { title: string; id: string; nodeCount: number; description?: string; level?: number } }) => {
  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: '8px',
        border: '2px solid #7950f2',
        backgroundColor: '#1a1b1e',
        minWidth: '180px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
        position: 'relative',
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{
          width: '10px',
          height: '10px',
          backgroundColor: '#7950f2',
          border: '2px solid #1a1b1e',
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
        <div
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#7950f2',
          }}
        />
        <Text size="sm" fw={600} c="white">
          {data.title}
        </Text>
      </div>
      {data.description && (
        <Text size="xs" c="dimmed" lineClamp={2}>
          {data.description}
        </Text>
      )}
      <Group gap="xs" mt={4}>
        <Badge size="xs" color="blue" variant="light">
          {data.nodeCount} nodes
        </Badge>
        {data.level && (
          <Badge size="xs" color="orange" variant="light">
            Lv {data.level}
          </Badge>
        )}
      </Group>
      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: '10px',
          height: '10px',
          backgroundColor: '#7950f2',
          border: '2px solid #1a1b1e',
        }}
      />
    </div>
  );
};

const nodeTypes = {
  questNode: QuestLineNodeComponent,
};

const QuestLineGraphEditorContent = ({
  questLine,
  questCollection,
  onClose,
  onSave,
}: Omit<QuestLineGraphEditorProps, 'opened'>) => {
  const [editedQuestLine, setEditedQuestLine] = useState<QuestLineItem | null>(questLine);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  // Initialize nodes and edges from quest line
  useState(() => {
    if (questLine) {
      const initialNodes: Node[] = questLine.questIds.map((questId, index) => {
        const quest = questCollection.find((q) => q.id === questId);
        return {
          id: questId,
          type: 'questNode',
          position: {
            x: questLine.sequential ? index * 250 + 50 : (index % 3) * 250 + 50,
            y: questLine.sequential ? 100 : Math.floor(index / 3) * 200 + 50,
          },
          data: {
            title: quest?.title || questId,
            description: quest?.metadata?.description || '',
            nodeCount: quest?.nodeCount || 0,
            level: quest?.metadata?.level,
          },
        };
      });

      const initialEdges: Edge[] = questLine.sequential
        ? questLine.questIds.slice(0, -1).map((questId, index) => ({
            id: `e-${questId}-${questLine.questIds[index + 1]}`,
            source: questId,
            target: questLine.questIds[index + 1],
            type: 'smoothstep',
            animated: true,
            style: { stroke: '#7950f2', strokeWidth: 2 },
          }))
        : [];

      setNodes(initialNodes);
      setEdges(initialEdges);
      setEditedQuestLine(questLine);
    }
  });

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
      const edge = {
        ...connection,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#7950f2', strokeWidth: 2 },
      };
      setEdges((eds) => addEdge(edge, eds));
    },
    []
  );

  const handleSave = () => {
    if (!editedQuestLine) return;

    // Update quest line based on current graph state
    const updatedQuestLine: QuestLineItem = {
      ...editedQuestLine,
      questIds: nodes.map((n) => n.id),
      sequential: editedQuestLine.sequential,
    };

    onSave?.(updatedQuestLine);
    onClose();
  };

  const handleSequentialToggle = (checked: boolean) => {
    setEditedQuestLine((prev) => (prev ? { ...prev, sequential: checked } : null));

    // Update edges based on sequential mode
    if (checked) {
      // Create sequential edges
      const sequentialEdges = nodes.slice(0, -1).map((node, index) => ({
        id: `e-${node.id}-${nodes[index + 1].id}`,
        source: node.id,
        target: nodes[index + 1].id,
        type: 'smoothstep' as const,
        animated: true,
        style: { stroke: '#7950f2', strokeWidth: 2 },
      }));
      setEdges(sequentialEdges);
    }
  };

  if (!editedQuestLine) return null;

  return (
    <Stack gap="md" style={{ height: '70vh' }}>
      <Group justify="space-between">
        <Stack gap={4} style={{ flex: 1 }}>
          <TextInput
            value={editedQuestLine.title}
            onChange={(e) =>
              setEditedQuestLine((prev) =>
                prev ? { ...prev, title: e.target.value } : null
              )
            }
            placeholder="Quest Line Title"
            styles={{ input: { fontWeight: 600, fontSize: '1.1em' } }}
          />
          <TextInput
            value={editedQuestLine.description || ''}
            onChange={(e) =>
              setEditedQuestLine((prev) =>
                prev ? { ...prev, description: e.target.value } : null
              )
            }
            placeholder="Quest Line Description (optional)"
            size="sm"
          />
        </Stack>
        <Switch
          label="Sequential"
          description="Quests must be completed in order"
          checked={editedQuestLine.sequential || false}
          onChange={(e) => handleSequentialToggle(e.currentTarget.checked)}
          color="violet"
        />
      </Group>

      <div
        ref={reactFlowWrapper}
        style={{
          flex: 1,
          border: '1px solid #373A40',
          borderRadius: '8px',
          overflow: 'hidden',
        }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{
            padding: 0.2,
            minZoom: 0.5,
            maxZoom: 1.5,
          }}
          snapToGrid
          snapGrid={[20, 20]}
          minZoom={0.3}
          maxZoom={2}
          defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#3a3a3a" gap={20} size={1} variant={BackgroundVariant.Dots} />
          <Controls />
          <MiniMap nodeColor="#7950f2" maskColor="rgba(0, 0, 0, 0.6)" />
        </ReactFlow>
      </div>

      <Group justify="space-between">
        <Text size="sm" c="dimmed">
          {nodes.length} quest{nodes.length !== 1 ? 's' : ''} in this quest line
          {editedQuestLine.sequential && ' (sequential order)'}
        </Text>
        <Group>
          <Button variant="subtle" color="gray" onClick={onClose} leftSection={<IconX size={16} />}>
            Cancel
          </Button>
          <Button
            color="violet"
            onClick={handleSave}
            leftSection={<IconDeviceFloppy size={16} />}
          >
            Save Quest Line
          </Button>
        </Group>
      </Group>
    </Stack>
  );
};

export const QuestLineGraphEditor = (props: QuestLineGraphEditorProps) => {
  if (!props.questLine) return null;

  return (
    <Modal
      opened={props.opened}
      onClose={props.onClose}
      title={
        <Group gap="xs">
          <Text fw={600} size="lg">
            Quest Line Editor
          </Text>
          <Badge color="violet" variant="light">
            Graph View
          </Badge>
        </Group>
      }
      size="90%"
      styles={{
        body: { height: '75vh' },
        content: { display: 'flex', flexDirection: 'column' },
      }}
    >
      <ReactFlowProvider>
        <QuestLineGraphEditorContent {...props} />
      </ReactFlowProvider>
    </Modal>
  );
};
