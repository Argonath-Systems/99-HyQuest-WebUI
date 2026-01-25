import { useState, useCallback } from 'react';
import { Modal, Stack, Group, Button, Text, Badge, Paper, Timeline, Divider } from '@mantine/core';
import { IconPlayerPlay, IconRefresh, IconCheck, IconX } from '@tabler/icons-react';
import type { Node, Edge } from '@xyflow/react';

interface QuestSimulatorProps {
  opened: boolean;
  onClose: () => void;
  nodes: Node[];
  edges: Edge[];
  questTitle?: string;
}

interface SimulationState {
  currentNodeId: string | null;
  visitedNodes: Set<string>;
  completedNodes: Set<string>;
  history: Array<{ nodeId: string; choice?: string }>;
  status: 'idle' | 'running' | 'success' | 'failed';
}

export const QuestSimulator = ({ 
  opened, 
  onClose, 
  nodes, 
  edges,
  questTitle = 'Quest Simulation'
}: QuestSimulatorProps) => {
  const [simulation, setSimulation] = useState<SimulationState>({
    currentNodeId: null,
    visitedNodes: new Set(),
    completedNodes: new Set(),
    history: [],
    status: 'idle',
  });

  const startSimulation = useCallback(() => {
    // Find the quest root node
    const rootNode = nodes.find(n => n.type === 'questRoot');
    if (!rootNode) {
      return;
    }

    setSimulation({
      currentNodeId: rootNode.id,
      visitedNodes: new Set([rootNode.id]),
      completedNodes: new Set(),
      history: [{ nodeId: rootNode.id }],
      status: 'running',
    });
  }, [nodes]);

  const resetSimulation = useCallback(() => {
    setSimulation({
      currentNodeId: null,
      visitedNodes: new Set(),
      completedNodes: new Set(),
      history: [],
      status: 'idle',
    });
  }, []);

  const moveToNextNode = useCallback((targetNodeId: string, choice?: string) => {
    const targetNode = nodes.find(n => n.id === targetNodeId);
    if (!targetNode) return;

    setSimulation(prev => {
      const newVisited = new Set(prev.visitedNodes);
      const newCompleted = new Set(prev.completedNodes);
      
      // Mark current node as completed
      if (prev.currentNodeId) {
        newCompleted.add(prev.currentNodeId);
      }
      
      // Add target to visited
      newVisited.add(targetNodeId);

      // Check if target is a success/failure node
      let newStatus = prev.status;
      if (targetNode.type === 'questSuccess') {
        newStatus = 'success';
      } else if (targetNode.type === 'questFailure') {
        newStatus = 'failed';
      }

      return {
        currentNodeId: targetNodeId,
        visitedNodes: newVisited,
        completedNodes: newCompleted,
        history: [...prev.history, { nodeId: targetNodeId, choice }],
        status: newStatus,
      };
    });
  }, [nodes]);

  const getCurrentNode = () => {
    if (!simulation.currentNodeId) return null;
    return nodes.find(n => n.id === simulation.currentNodeId);
  };

  const getNextNodes = () => {
    if (!simulation.currentNodeId) return [];
    const outgoingEdges = edges.filter(e => e.source === simulation.currentNodeId);
    return outgoingEdges.map(edge => ({
      edge,
      node: nodes.find(n => n.id === edge.target),
    })).filter(item => item.node);
  };

  const currentNode = getCurrentNode();
  const nextNodes = getNextNodes();

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="xs">
          <IconPlayerPlay size={20} color="#51cf66" />
          <Text fw={600} size="lg">
            Quest Simulator: {questTitle}
          </Text>
          {simulation.status === 'success' && (
            <Badge color="green" variant="filled" leftSection={<IconCheck size={12} />}>
              Success
            </Badge>
          )}
          {simulation.status === 'failed' && (
            <Badge color="red" variant="filled" leftSection={<IconX size={12} />}>
              Failed
            </Badge>
          )}
        </Group>
      }
      size="xl"
    >
      <Stack gap="md">
        <Group>
          {simulation.status === 'idle' && (
            <Button
              leftSection={<IconPlayerPlay size={16} />}
              color="green"
              onClick={startSimulation}
            >
              Start Simulation
            </Button>
          )}
          {simulation.status !== 'idle' && (
            <Button
              leftSection={<IconRefresh size={16} />}
              variant="light"
              color="gray"
              onClick={resetSimulation}
            >
              Reset
            </Button>
          )}
          <Badge variant="light" size="lg">
            Nodes Visited: {simulation.visitedNodes.size} / {nodes.length}
          </Badge>
        </Group>

        <Divider />

        {/* Current Node Display */}
        {currentNode && (
          <Paper p="md" withBorder style={{ backgroundColor: 'rgba(81, 207, 102, 0.05)' }}>
            <Stack gap="sm">
              <Group justify="space-between">
                <Group gap="xs">
                  <Badge color="green" variant="filled">
                    Current
                  </Badge>
                  <Text fw={600} size="lg">
                    {String(currentNode.data.label || currentNode.type)}
                  </Text>
                </Group>
                <Badge variant="outline">
                  {currentNode.type}
                </Badge>
              </Group>

              {currentNode.data.config && typeof currentNode.data.config === 'object' ? (
                <Paper p="sm" withBorder>
                  <Text size="sm" c="dimmed" fw={500} mb="xs">
                    Node Configuration:
                  </Text>
                  <pre style={{ 
                    fontSize: '0.75rem', 
                    overflow: 'auto',
                    margin: 0,
                    maxHeight: '150px',
                  }}>
                    {JSON.stringify(currentNode.data.config, null, 2)}
                  </pre>
                </Paper>
              ) : null}
            </Stack>
          </Paper>
        )}

        {/* Next Options */}
        {nextNodes.length > 0 && simulation.status === 'running' && (
          <Stack gap="xs">
            <Text fw={600} size="sm" c="dimmed">
              Choose Next Action:
            </Text>
            {nextNodes.map(({ edge, node }) => (
              <Paper
                key={edge.id}
                p="md"
                withBorder
                style={{
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': {
                    backgroundColor: 'rgba(100, 100, 100, 0.05)',
                  },
                }}
                onClick={() => node && moveToNextNode(node.id, String(edge.label || ''))}
              >
                <Group justify="space-between">
                  <Stack gap={4}>
                    <Text fw={600}>
                      {String(node?.data.label || node?.type || 'Unknown')}
                    </Text>
                    {edge.label && (
                      <Text size="sm" c="dimmed">
                        Choice: {String(edge.label)}
                      </Text>
                    )}
                  </Stack>
                  <Badge variant="light">
                    {node?.type}
                  </Badge>
                </Group>
              </Paper>
            ))}
          </Stack>
        )}

        {/* Simulation Complete */}
        {(simulation.status === 'success' || simulation.status === 'failed') && (
          <Paper p="md" withBorder style={{ 
            backgroundColor: simulation.status === 'success' 
              ? 'rgba(81, 207, 102, 0.1)' 
              : 'rgba(250, 82, 82, 0.1)',
          }}>
            <Group>
              {simulation.status === 'success' ? (
                <IconCheck size={24} color="#51cf66" />
              ) : (
                <IconX size={24} color="#fa5252" />
              )}
              <Text fw={600} size="lg">
                Quest {simulation.status === 'success' ? 'Completed Successfully!' : 'Failed!'}
              </Text>
            </Group>
          </Paper>
        )}

        {/* History Timeline */}
        {simulation.history.length > 0 && (
          <>
            <Divider />
            <Stack gap="xs">
              <Text fw={600} size="sm" c="dimmed">
                Simulation History:
              </Text>
              <Timeline active={simulation.history.length - 1} bulletSize={20} lineWidth={2}>
                {simulation.history.map((step, index) => {
                  const node = nodes.find(n => n.id === step.nodeId);
                  const isCompleted = simulation.completedNodes.has(step.nodeId);
                  const isCurrent = simulation.currentNodeId === step.nodeId;

                  return (
                    <Timeline.Item
                      key={`${step.nodeId}-${index}`}
                      bullet={
                        isCompleted ? (
                          <IconCheck size={12} />
                        ) : isCurrent ? (
                          <IconPlayerPlay size={12} />
                        ) : undefined
                      }
                      title={
                        <Group gap="xs">
                          <Text size="sm" fw={isCurrent ? 600 : 400}>
                            {String(node?.data.label || node?.type || step.nodeId)}
                          </Text>
                          {isCurrent && (
                            <Badge size="xs" color="green" variant="filled">
                              Current
                            </Badge>
                          )}
                        </Group>
                      }
                    >
                      <Text size="xs" c="dimmed">
                        {node?.type}
                        {step.choice && ` → ${step.choice}`}
                      </Text>
                    </Timeline.Item>
                  );
                })}
              </Timeline>
            </Stack>
          </>
        )}

        {simulation.status === 'idle' && !currentNode && (
          <Paper p="xl" withBorder style={{ textAlign: 'center' }}>
            <Stack gap="md" align="center">
              <IconPlayerPlay size={48} color="#888" />
              <Text c="dimmed">
                Click "Start Simulation" to begin testing your quest flow
              </Text>
            </Stack>
          </Paper>
        )}
      </Stack>
    </Modal>
  );
};
