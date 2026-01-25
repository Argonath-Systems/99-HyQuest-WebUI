import { useState } from 'react';
import { Stack, Text, Paper, Group, ScrollArea, Tree, type TreeNodeData, Divider, Badge, Tooltip, Collapse } from '@mantine/core';
import { IconFolder, IconFile, IconChevronRight, IconRoute, IconChevronDown } from '@tabler/icons-react';
import type { Node, Edge } from '@xyflow/react';
import { QuestLineGraphEditor } from './QuestLineGraphEditor';
import type { QuestLineItem } from '../../types/questLine';

interface QuestItem {
  id: string;
  title: string;
  nodeCount: number;
  metadata?: Record<string, unknown>;
}

interface QuestLine {
  id: string;
  title: string;
  description?: string;
  questIds: string[];
  sequential?: boolean;
}

interface QuestHierarchyPanelProps {
  nodes: Node[];
  edges: Edge[];
  onNodeSelect: (nodeId: string) => void;
  questCollection?: QuestItem[];
  currentQuestId?: string;
  onQuestSwitch?: (questId: string) => void;
  questLines?: QuestLine[];
  onQuestLineUpdate?: (questLine: QuestLineItem) => void;
}

export const QuestHierarchyPanel = ({ 
  nodes, 
  edges, 
  onNodeSelect, 
  questCollection = [],
  currentQuestId,
  onQuestSwitch,
  questLines = [],
  onQuestLineUpdate,
}: QuestHierarchyPanelProps) => {
  const [selectedQuestLine, setSelectedQuestLine] = useState<QuestLineItem | null>(null);
  const [questLineModalOpened, setQuestLineModalOpened] = useState(false);
  const [expandedQuestLines, setExpandedQuestLines] = useState<Set<string>>(new Set(questLines.map(ql => ql.id)));
  const [uncategorizedExpanded, setUncategorizedExpanded] = useState(true);
  
  // Helper to determine quest status
  const getQuestStatus = (quest: QuestItem): { status: string; color: string } => {
    // Check if quest is currently active
    if (quest.id === currentQuestId) {
      return { status: 'Active', color: 'blue' };
    }
    
    // Validate quest structure
    const hasRoot = nodes.some(n => n.type === 'questRoot');
    const hasTerminal = nodes.some(n => n.type === 'questSuccess' || n.type === 'questFailure');
    
    if (!hasRoot) {
      return { status: 'Invalid', color: 'red' };
    }
    
    if (!hasTerminal) {
      return { status: 'Incomplete', color: 'yellow' };
    }
    
    return { status: 'Valid', color: 'green' };
  };
  
  const handleQuestLineClick = (questLine: QuestLine) => {
    setSelectedQuestLine(questLine as QuestLineItem);
    setQuestLineModalOpened(true);
  };

  const handleQuestLineSave = (questLine: QuestLineItem) => {
    onQuestLineUpdate?.(questLine);
    setQuestLineModalOpened(false);
  };

  const toggleQuestLine = (questLineId: string) => {
    setExpandedQuestLines((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questLineId)) {
        newSet.delete(questLineId);
      } else {
        newSet.add(questLineId);
      }
      return newSet;
    });
  };

  // Get quests that are not in any quest line
  const questsInLines = new Set(questLines.flatMap(ql => ql.questIds));
  const uncategorizedQuests = questCollection.filter(q => !questsInLines.has(q.id));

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
      <Text fw={600} size="sm">Quest Hierarchy</Text>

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

        {/* Quest Lines with nested quests */}
        {questLines.length > 0 && (
          <>
            <Divider my="md" />
            <Stack gap="xs">
              <Group justify="space-between">
                <Text size="xs" fw={600} c="dimmed">Quest Lines ({questLines.length})</Text>
              </Group>
              {questLines.map((questLine) => {
                const isExpanded = expandedQuestLines.has(questLine.id);
                return (
                  <Stack key={questLine.id} gap={4}>
                    <Paper 
                      p="xs" 
                      withBorder 
                      style={{ 
                        cursor: 'pointer',
                        borderColor: '#7950f2',
                        backgroundColor: 'rgba(121, 80, 242, 0.05)',
                      }}
                    >
                      <Group justify="space-between" wrap="nowrap">
                        <Group 
                          gap="xs" 
                          style={{ flex: 1, minWidth: 0 }}
                          onClick={() => toggleQuestLine(questLine.id)}
                        >
                          {isExpanded ? (
                            <IconChevronDown size={14} color="#7950f2" style={{ flexShrink: 0 }} />
                          ) : (
                            <IconChevronRight size={14} color="#7950f2" style={{ flexShrink: 0 }} />
                          )}
                          <IconRoute size={14} color="#7950f2" style={{ flexShrink: 0 }} />
                          <Tooltip label={questLine.title} disabled={questLine.title.length <= 20}>
                            <Text size="sm" fw={500} c="#7950f2" truncate>
                              {questLine.title}
                            </Text>
                          </Tooltip>
                        </Group>
                        <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
                          {questLine.sequential && (
                            <Badge size="xs" color="violet" variant="light">
                              Sequential
                            </Badge>
                          )}
                          <Badge 
                            size="xs" 
                            color="violet" 
                            variant="dot"
                            style={{ cursor: 'pointer' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuestLineClick(questLine);
                            }}
                          >
                            Edit
                          </Badge>
                        </Group>
                      </Group>
                    </Paper>
                    
                    <Collapse in={isExpanded}>
                      <Stack gap={4} ml={24}>
                        {questLine.questIds.map((questId, index) => {
                          const quest = questCollection.find(q => q.id === questId);
                          if (!quest) return null;
                          const { status, color } = getQuestStatus(quest);
                          return (
                            <Paper
                              key={questId}
                              p="xs"
                              withBorder
                              style={{
                                cursor: 'pointer',
                                backgroundColor: quest.id === currentQuestId ? 'rgba(212, 175, 55, 0.1)' : undefined,
                                borderColor: quest.id === currentQuestId ? '#d4af37' : 'rgba(121, 80, 242, 0.2)',
                                borderLeft: '3px solid #7950f2',
                              }}
                              onClick={() => onQuestSwitch && onQuestSwitch(quest.id)}
                            >
                              <Group justify="space-between" wrap="nowrap">
                                <Group gap="xs" style={{ flex: 1, minWidth: 0 }}>
                                  {questLine.sequential && (
                                    <Badge size="xs" color="violet" variant="light" style={{ flexShrink: 0 }}>
                                      {index + 1}
                                    </Badge>
                                  )}
                                  <IconFile size={12} color="#d4af37" style={{ flexShrink: 0 }} />
                                  <Stack gap={0} style={{ flex: 1, minWidth: 0 }}>
                                    <Tooltip label={quest.title} disabled={quest.title.length <= 25}>
                                      <Text 
                                        size="sm" 
                                        fw={quest.id === currentQuestId ? 600 : 400}
                                        truncate
                                      >
                                        {quest.title}
                                      </Text>
                                    </Tooltip>
                                    <Text size="xs" c="dimmed">
                                      {quest.nodeCount} nodes
                                    </Text>
                                  </Stack>
                                </Group>
                                <Badge size="xs" color={color} variant="light" style={{ flexShrink: 0 }}>
                                  {status}
                                </Badge>
                              </Group>
                            </Paper>
                          );
                        })}
                      </Stack>
                    </Collapse>
                  </Stack>
                );
              })}
            </Stack>
          </>
        )}

        {/* Uncategorized Quests */}
        {uncategorizedQuests.length > 0 && (
          <>
            <Divider my="md" />
            <Stack gap="xs">
              <Paper
                p="xs"
                withBorder
                style={{
                  cursor: 'pointer',
                  backgroundColor: 'rgba(100, 100, 100, 0.05)',
                }}
                onClick={() => setUncategorizedExpanded(!uncategorizedExpanded)}
              >
                <Group gap="xs">
                  {uncategorizedExpanded ? (
                    <IconChevronDown size={14} color="#888" style={{ flexShrink: 0 }} />
                  ) : (
                    <IconChevronRight size={14} color="#888" style={{ flexShrink: 0 }} />
                  )}
                  <Text size="xs" fw={600} c="dimmed">
                    Uncategorized Quests ({uncategorizedQuests.length})
                  </Text>
                </Group>
              </Paper>
              
              <Collapse in={uncategorizedExpanded}>
                <Stack gap={4}>
                  {uncategorizedQuests.map((quest) => {
                    const { status, color } = getQuestStatus(quest);
                    return (
                      <Paper 
                        key={quest.id} 
                        p="xs" 
                        withBorder 
                        style={{ 
                          cursor: 'pointer',
                          backgroundColor: quest.id === currentQuestId ? 'rgba(212, 175, 55, 0.1)' : undefined,
                          borderColor: quest.id === currentQuestId ? '#d4af37' : undefined,
                        }}
                        onClick={() => onQuestSwitch && onQuestSwitch(quest.id)}
                      >
                        <Group justify="space-between" wrap="nowrap">
                          <Group gap="xs" style={{ flex: 1, minWidth: 0 }}>
                            <IconFolder size={14} color="#d4af37" style={{ flexShrink: 0 }} />
                            <Stack gap={0} style={{ flex: 1, minWidth: 0 }}>
                              <Tooltip label={quest.title} disabled={quest.title.length <= 25}>
                                <Text 
                                  size="sm" 
                                  fw={quest.id === currentQuestId ? 600 : 400}
                                  truncate
                                >
                                  {quest.title}
                                </Text>
                              </Tooltip>
                              <Text size="xs" c="dimmed">
                                {quest.nodeCount} nodes
                              </Text>
                            </Stack>
                          </Group>
                          <Badge size="xs" color={color} variant="light" style={{ flexShrink: 0 }}>
                            {status}
                          </Badge>
                        </Group>
                      </Paper>
                    );
                  })}
                </Stack>
              </Collapse>
            </Stack>
          </>
        )}
      </ScrollArea>

      <QuestLineGraphEditor
        questLine={selectedQuestLine}
        questCollection={questCollection}
        opened={questLineModalOpened}
        onClose={() => setQuestLineModalOpened(false)}
        onSave={handleQuestLineSave}
      />
    </Stack>
  );
};
