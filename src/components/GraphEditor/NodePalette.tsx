import { useState } from 'react';
import { Stack, TextInput, Paper, Text, Group, ScrollArea, Divider } from '@mantine/core';
import { 
  IconSearch, IconRocket, IconCircleDot, IconTarget, IconGift, 
  IconGitBranch, IconBolt, IconMessages, IconNote, IconCheck,
  IconMapPin, IconClock, IconUsers, IconSword
} from '@tabler/icons-react';

interface NodePaletteItem {
  type: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  category: string;
}

const paletteItems: NodePaletteItem[] = [
  // Core Structure
  {
    type: 'questRoot',
    label: 'Quest Root',
    description: 'Starting point of quest graph',
    icon: <IconRocket size={20} />,
    color: '#51cf66',
    category: '⭐ Core',
  },
  {
    type: 'stage',
    label: 'Stage',
    description: 'Quest phase or chapter',
    icon: <IconCircleDot size={20} />,
    color: '#339af0',
    category: '⭐ Core',
  },
  
  // Objectives & Tasks
  {
    type: 'objective',
    label: 'Objective',
    description: 'Goal to complete',
    icon: <IconTarget size={20} />,
    color: '#22b8cf',
    category: '🎯 Objectives',
  },
  {
    type: 'check',
    label: 'Check',
    description: 'Verify conditions/requirements',
    icon: <IconCheck size={20} />,
    color: '#4c6ef5',
    category: '🎯 Objectives',
  },
  {
    type: 'location',
    label: 'Location',
    description: 'Go to specific place',
    icon: <IconMapPin size={20} />,
    color: '#15aabf',
    category: '🎯 Objectives',
  },
  {
    type: 'combat',
    label: 'Combat',
    description: 'Kill enemies',
    icon: <IconSword size={20} />,
    color: '#e03131',
    category: '🎯 Objectives',
  },
  
  // Interaction
  {
    type: 'dialog',
    label: 'Dialog',
    description: 'NPC conversation with choices',
    icon: <IconMessages size={20} />,
    color: '#f06595',
    category: '💬 Interaction',
  },
  
  // Logic & Flow
  {
    type: 'condition',
    label: 'Condition',
    description: 'If/else branching logic',
    icon: <IconGitBranch size={20} />,
    color: '#ff922b',
    category: '🔀 Logic',
  },
  {
    type: 'trigger',
    label: 'Trigger',
    description: 'Event activation',
    icon: <IconBolt size={20} />,
    color: '#9775fa',
    category: '🔀 Logic',
  },
  {
    type: 'timer',
    label: 'Timer',
    description: 'Time-based event',
    icon: <IconClock size={20} />,
    color: '#fd7e14',
    category: '🔀 Logic',
  },
  
  // Rewards
  {
    type: 'reward',
    label: 'Reward',
    description: 'Give items, XP, or currency',
    icon: <IconGift size={20} />,
    color: '#d4af37',
    category: '🎁 Rewards',
  },
  
  // Party & Social
  {
    type: 'party',
    label: 'Party',
    description: 'Group quest requirements',
    icon: <IconUsers size={20} />,
    color: '#7950f2',
    category: '👥 Social',
  },
  
  // Utility
  {
    type: 'comment',
    label: 'Comment',
    description: 'Notes and annotations',
    icon: <IconNote size={20} />,
    color: '#ffd43b',
    category: '📝 Utility',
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
