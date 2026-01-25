import { useCallback, useMemo } from 'react';
import { Modal, Box, Text, Group, Button } from '@mantine/core';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  type Node,
  type Edge,
  useNodesState,
  useEdgesState,
  Position,
  Handle
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

interface QuestCollectionItem {
  id: string;
  title: string;
  metadata: any;
  nodes: Node[];
  edges: Edge[];
}

interface GlobalQuestViewProps {
  opened: boolean;
  onClose: () => void;
  quests: QuestCollectionItem[];
  currentQuestId: string;
  onSelectQuest: (questId: string) => void;
}

// Custom node to representing a Quest
const QuestNode = ({ data }: { data: { title: string; id: string; isActive: boolean; nodeCount: number; onSelect: () => void } }) => {
  return (
    <div style={{
      padding: '10px 20px',
      borderRadius: '8px',
      background: data.isActive ? '#fff9db' : 'white',
      border: `2px solid ${data.isActive ? '#d4af37' : '#dee2e6'}`,
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      minWidth: '150px',
      cursor: 'pointer',
      textAlign: 'center'
    }} onClick={data.onSelect}>
      <Handle type="target" position={Position.Top} style={{ visibility: 'hidden' }} />
      
      <Text fw={700} size="sm">{data.title}</Text>
      <Text size="xs" c="dimmed">ID: {data.id}</Text>
      <Text size="xs" c="dimmed">{data.nodeCount} nodes</Text>
      
      <Handle type="source" position={Position.Bottom} style={{ visibility: 'hidden' }} />
    </div>
  );
};

const nodeTypes = {
  quest: QuestNode
};

const GlobalQuestGraph = ({ quests, currentQuestId, onSelectQuest }: Omit<GlobalQuestViewProps, 'opened' | 'onClose'>) => {
  
  // Layout quests in a grid for now
  const initialNodes: Node[] = useMemo(() => {
    const cols = Math.ceil(Math.sqrt(quests.length));
    
    return quests.map((quest, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      
      return {
        id: quest.id,
        type: 'quest',
        position: { x: col * 250, y: row * 150 },
        data: { 
          title: quest.title, 
          id: quest.id,
          isActive: quest.id === currentQuestId,
          nodeCount: quest.nodes.length,
          onSelect: () => onSelectQuest(quest.id)
        }
      };
    });
  }, [quests, currentQuestId, onSelectQuest]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-right"
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
};

export const GlobalQuestView = ({ opened, onClose, quests, currentQuestId, onSelectQuest }: GlobalQuestViewProps) => {
  const handleSelect = (id: string) => {
    onSelectQuest(id);
    onClose();
  };

  return (
    <Modal 
      opened={opened} 
      onClose={onClose} 
      title={<Text fw={700}>Global Quest View</Text>}
      fullScreen
      styles={{ body: { height: 'calc(100vh - 60px)', padding: 0 } }}
    >
      <ReactFlowProvider>
        <GlobalQuestGraph 
          quests={quests} 
          currentQuestId={currentQuestId} 
          onSelectQuest={handleSelect} 
        />
      </ReactFlowProvider>
    </Modal>
  );
};

