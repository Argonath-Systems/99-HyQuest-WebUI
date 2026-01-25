import { Stack, Text, Paper, Group, ActionIcon, ScrollArea, Tree, type TreeNodeData, Divider, Tooltip, Button } from '@mantine/core';
import { IconFolder, IconFile, IconChevronRight, IconPlus, IconEye, IconWorld } from '@tabler/icons-react';
import type { Node, Edge } from '@xyflow/react';

interface QuestItem {
  id: string;
  title: string;
  nodeCount: number;
}

interface QuestHierarchyPanelProps {
  nodes: Node[];
  edges: Edge[];
  onNodeSelect: (nodeId: string) => void;
  questCollection?: QuestItem[];
  currentQuestId?: string;
  onQuestSwitch?: (questId: string) => void;
  onAddNode?: () => void;
  onShowGlobalView?: () => void;
}

export const QuestHierarchyPanel = ({ 
  nodes, 
  edges, 
  onNodeSelect, 
  questCollection = [],
  currentQuestId,
  onQuestSwitch,
  onAddNode,
  onShowGlobalView
}: QuestHierarchyPanelProps) => {
  // Build tree structure from nodes and edges
  const buildTree = (): TreeNodeData[] => {
    if (nodes.length === 0) {
      return [{
        value: 'empty',
        label: 'No nodes yet',
      }];
    }

    // Find root node
    const root = nodes.find(n => n.type === 'questRoot');
    if (!root) {
      return nodes.map(node => ({
        value: node.id,
        label: String(node.data.label || node.type),
      }));
    }

    // Recursive function to build tree from edges
    const buildNodeTree = (nodeId: string, visited = new Set<string>()): TreeNodeData => {
      if (visited.has(nodeId)) {
        return {
          value: nodeId,
          label: '(circular reference)',
        };
      }
      
      visited.add(nodeId);
      
      const node = nodes.find(n => n.id === nodeId);
      if (!node) {
        return {
          value: nodeId,
          label: '(unknown)',
        };
      }

      // Find children
      const children = edges
        .filter(e => e.source === nodeId)
        .map(e => buildNodeTree(e.target, new Set(visited)));

      return {
        value: node.id,
        label: String(node.data.label || node.type),
        children: children.length > 0 ? children : undefined,
      };
    };

    return [buildNodeTree(root.id)];
  };

  return (
    <Stack gap="md" p="md" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Group justify="space-between">
        <Text fw={600} size="sm">Quest Hierarchy</Text>
        <Tooltip label="Add Node">
          <ActionIcon 
            size="sm" 
            variant="subtle" 
            color="gold"
            onClick={onAddNode}
            disabled={!onAddNode}
          >
            <IconPlus size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>

      <ScrollArea style={{ flex: 1 }}>
        <Paper p="sm" withBorder>
          <Tree
            data={buildTree()}
            renderNode={({ node, expanded, hasChildren, elementProps }) => (
              <Group gap={5} {...elementProps}>
                {hasChildren && (
                  <IconChevronRight
                    size={14}
                    style={{
                      transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s',
                    }}
                  />
                )}
                <IconFile size={14} color="#d4af37" />
                <Text 
                  size="sm" 
                  style={{ cursor: 'pointer' }}
                  onClick={() => onNodeSelect(node.value)}
                >
                  {node.label}
                </Text>
              </Group>
            )}
          />
        </Paper>

        {/* Quest Collection */}
        {questCollection.length > 0 && (
          <>
            <Divider my="md" />
            <Stack gap="xs">
              <Group justify="space-between">
                <Text size="xs" fw={600} c="dimmed">Quest Collection ({questCollection.length})</Text>
                {onShowGlobalView && (
                  <Tooltip label="Global View">
                    <ActionIcon 
                      size="sm" 
                      variant="subtle" 
                      color="blue"
                      onClick={onShowGlobalView}
                    >
                      <IconWorld size={14} />
                    </ActionIcon>
                  </Tooltip>
                )}
              </Group>
              {questCollection.map((quest) => (
                <Paper 
                  key={quest.id} 
                  p="xs" 
                  withBorder 
                  style={{ 
                    cursor: 'pointer',
                    backgroundColor: quest.id === currentQuestId ? 'rgba(212, 175, 55, 0.1)' : undefined,
                    borderColor: quest.id === currentQuestId ? '#d4af37' : undefined,
                  }}
                >
                  <Group justify="space-between">
                    <Group gap="xs">
                      <IconFolder size={14} color="#d4af37" />
                      <Stack gap={0}>
                        <Text size="sm" fw={quest.id === currentQuestId ? 600 : 400}>
                          {quest.title}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {quest.nodeCount} nodes
                        </Text>
                      </Stack>
                    </Group>
                    {quest.id !== currentQuestId && onQuestSwitch && (
                      <Tooltip label="View Quest">
                        <ActionIcon 
                          size="sm" 
                          variant="subtle" 
                          color="blue"
                          onClick={() => onQuestSwitch(quest.id)}
                        >
                          <IconEye size={14} />
                        </ActionIcon>
                      </Tooltip>
                    )}
                  </Group>
                </Paper>
              ))}
            </Stack>
          </>
        )}
      </ScrollArea>
    </Stack>
  );
};
