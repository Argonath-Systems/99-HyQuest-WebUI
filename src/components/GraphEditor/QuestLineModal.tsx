import { Modal, Stack, Text, Group, Badge, Paper, Divider, Timeline } from '@mantine/core';
import { IconRoute, IconCircleCheck, IconArrowRight, IconShare } from '@tabler/icons-react';
import type { QuestLineItem } from '../../types/questLine';

interface QuestCollectionItem {
  id: string;
  title: string;
  nodeCount: number;
  metadata?: Record<string, unknown>;
}

interface QuestLineModalProps {
  questLine: QuestLineItem | null;
  questCollection: QuestCollectionItem[];
  opened: boolean;
  onClose: () => void;
  onQuestSwitch?: (questId: string) => void;
}

export const QuestLineModal = ({ 
  questLine, 
  questCollection, 
  opened, 
  onClose,
  onQuestSwitch 
}: QuestLineModalProps) => {
  if (!questLine) return null;

  const quests = questLine.questIds
    .map(id => questCollection.find(q => q.id === id))
    .filter(Boolean) as QuestCollectionItem[];

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="xs">
          <IconRoute size={20} color="#7950f2" />
          <Text fw={600}>{questLine.title}</Text>
          {questLine.sequential && (
            <Badge size="sm" color="violet" variant="light">
              Sequential
            </Badge>
          )}
        </Group>
      }
      size="lg"
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          {questLine.sequential 
            ? 'Quests must be completed in order' 
            : 'Quests can be completed in any order'}
        </Text>

        <Divider />

        {questLine.sequential ? (
          <Timeline active={-1} bulletSize={24} lineWidth={2} color="violet">
            {quests.map((quest, index) => (
              <Timeline.Item
                key={quest.id}
                bullet={<Text size="xs" fw={600}>{index + 1}</Text>}
                title={
                  <Paper
                    p="sm"
                    withBorder
                    style={{ 
                      cursor: onQuestSwitch ? 'pointer' : 'default',
                      borderColor: '#7950f2',
                    }}
                    onClick={() => onQuestSwitch?.(quest.id)}
                  >
                    <Stack gap="xs">
                      <Group justify="space-between">
                        <Text size="sm" fw={600}>{quest.title}</Text>
                        {index < quests.length - 1 && (
                          <IconArrowRight size={16} color="#7950f2" />
                        )}
                        {index === quests.length - 1 && (
                          <IconCircleCheck size={16} color="#51cf66" />
                        )}
                      </Group>
                      {Boolean(quest.metadata?.description) && (
                        <Text size="xs" c="dimmed" lineClamp={2}>
                          {(quest.metadata?.description as string) || ''}
                        </Text>
                      )}
                      <Group gap="xs">
                        <Badge size="xs" variant="light" color="blue">
                          {quest.nodeCount} nodes
                        </Badge>
                        {Boolean(quest.metadata?.level) && (
                          <Badge size="xs" variant="light" color="orange">
                            Level {(quest.metadata?.level as number) || 0}
                          </Badge>
                        )}
                      </Group>
                    </Stack>
                  </Paper>
                }
              />
            ))}
          </Timeline>
        ) : (
          <Stack gap="sm">
            <Group gap="xs" mb="xs">
              <IconShare size={16} color="#7950f2" />
              <Text size="sm" fw={600} c="violet">Parallel Quests</Text>
            </Group>
            {quests.map((quest, index) => (
              <Paper
                key={quest.id}
                p="sm"
                withBorder
                style={{ 
                  cursor: onQuestSwitch ? 'pointer' : 'default',
                  borderColor: '#7950f2',
                }}
                onClick={() => onQuestSwitch?.(quest.id)}
              >
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Group gap="xs">
                      <Text size="xs" c="dimmed">{index + 1}.</Text>
                      <Text size="sm" fw={600}>{quest.title}</Text>
                    </Group>
                  </Group>
                  {Boolean(quest.metadata?.description) && (
                    <Text size="xs" c="dimmed" lineClamp={2}>
                      {(quest.metadata?.description as string) || ''}
                    </Text>
                  )}
                  <Group gap="xs">
                    <Badge size="xs" variant="light" color="blue">
                      {quest.nodeCount} nodes
                    </Badge>
                    {Boolean(quest.metadata?.level) && (
                      <Badge size="xs" variant="light" color="orange">
                        Level {(quest.metadata?.level as number) || 0}
                      </Badge>
                    )}
                  </Group>
                </Stack>
              </Paper>
            ))}
          </Stack>
        )}
      </Stack>
    </Modal>
  );
};
