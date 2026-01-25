import { useState } from 'react';
import { Stack, TextInput, Paper, Text, Group, ScrollArea, Divider } from '@mantine/core';
import { IconSearch, IconRocket, IconCircleDot, IconTarget, IconGift, IconGitBranch, IconBolt, IconMessages } from '@tabler/icons-react';

interface NodePaletteItem {
  type: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  category: string;
}

const paletteItems: NodePaletteItem[] = [
  {
    type: 'questRoot',
    label: 'Quest Root',
    description: 'Start of the quest',
    icon: <IconRocket size={20} />,
    color: '#51cf66',
    category: 'Core',
  },
  {
    type: 'stage',
    label: 'Stage',
    description: 'Quest stage or step',
    icon: <IconCircleDot size={20} />,
    color: '#339af0',
    category: 'Core',
  },
  {
    type: 'objective',
    label: 'Objective',
    description: 'Task to complete',
    icon: <IconTarget size={20} />,
    color: '#22b8cf',
    category: 'Tasks',
  },
  {
    type: 'reward',
    label: 'Reward',
    description: 'Give items or XP',
    icon: <IconGift size={20} />,
    color: '#d4af37',
    category: 'Rewards',
  },
  {
    type: 'condition',
    label: 'Condition',
    description: 'Branch logic',
    icon: <IconGitBranch size={20} />,
    color: '#ff922b',
    category: 'Logic',
  },
  {
    type: 'trigger',
    label: 'Trigger',
    description: 'Event trigger',
    icon: <IconBolt size={20} />,
    color: '#9775fa',
    category: 'Events',
  },
  {
    type: 'dialog',
    label: 'Dialog',
    description: 'NPC conversation',
    icon: <IconMessages size={20} />,
    color: '#f06595',
    category: 'Interaction',
  },
];

interface NodePaletteProps {
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
}

export const NodePalette = ({ onDragStart }: NodePaletteProps) => {
  const [search, setSearch] = useState('');

  const filteredItems = paletteItems.filter(
    (item) =>
      item.label.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase())
  );

  const categories = Array.from(new Set(filteredItems.map((item) => item.category)));

  return (
    <Stack gap="md" style={{ height: '100%' }}>
      <TextInput
        placeholder="Search nodes..."
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        size="sm"
      />

      <ScrollArea style={{ flex: 1 }}>
        <Stack gap="md">
          {categories.map((category) => (
            <div key={category}>
              <Text size="xs" fw={600} c="dimmed" mb="xs">
                {category}
              </Text>
              <Stack gap="xs">
                {filteredItems
                  .filter((item) => item.category === category)
                  .map((item) => (
                    <Paper
                      key={item.type}
                      p="sm"
                      radius="md"
                      withBorder
                      style={{
                        cursor: 'grab',
                        borderColor: item.color,
                        borderWidth: 2,
                        backgroundColor: 'rgba(0, 0, 0, 0.3)',
                        transition: 'all 0.2s',
                      }}
                      onDragStart={(event) => onDragStart(event, item.type)}
                      draggable
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.02)';
                        e.currentTarget.style.borderColor = '#d4af37';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.borderColor = item.color;
                      }}
                    >
                      <Group gap="sm">
                        <div style={{ color: item.color }}>{item.icon}</div>
                        <div style={{ flex: 1 }}>
                          <Text size="sm" fw={500}>
                            {item.label}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {item.description}
                          </Text>
                        </div>
                      </Group>
                    </Paper>
                  ))}
              </Stack>
              <Divider my="md" />
            </div>
          ))}
        </Stack>
      </ScrollArea>
    </Stack>
  );
};
