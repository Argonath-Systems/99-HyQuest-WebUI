import { useState } from 'react';
import { Stack, Paper, Text, Group, Collapse, ActionIcon, SimpleGrid, Box } from '@mantine/core';
import { 
  IconChevronDown, IconChevronRight,
  IconRocket, IconCircleDot, IconTarget, IconGift, 
  IconGitBranch, IconBolt, IconMessages, IconNote, IconCheck,
  IconMapPin, IconClock, IconUsers, IconSword, IconCircleCheck, IconCircleX, IconStar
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
  {
    type: 'questSuccess',
    label: 'Quest Success',
    description: 'Quest completion endpoint',
    icon: <IconCircleCheck size={20} />,
    color: '#51cf66',
    category: '⭐ Core',
  },
  {
    type: 'questFailure',
    label: 'Quest Failure',
    description: 'Quest failure endpoint',
    icon: <IconCircleX size={20} />,
    color: '#fa5252',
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
  {
    type: 'reputation',
    label: 'Reputation',
    description: 'Gain/lose faction reputation',
    icon: <IconStar size={20} />,
    color: '#845ef7',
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

const CategorySection = ({ 
  title, 
  items, 
  onDragStart, 
  defaultOpen = true 
}: { 
  title: string; 
  items: NodePaletteItem[]; 
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
  defaultOpen?: boolean;
}) => {
  const [opened, setOpened] = useState(defaultOpen);

  return (
    <Box>
      <Group 
        onClick={() => setOpened(!opened)} 
        style={{ cursor: 'pointer', userSelect: 'none' }}
        p="xs"
        mb="xs"
      >
        <ActionIcon size="xs" variant="subtle">
          {opened ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
        </ActionIcon>
        <Text size="xs" fw={600} style={{ flex: 1 }}>
          {title}
        </Text>
      </Group>
      <Collapse in={opened}>
        <SimpleGrid cols={2} spacing="xs" mb="md">
          {items.map((item) => (
            <Paper
              key={item.type}
              p={8}
              radius="md"
              withBorder
              style={{
                cursor: 'grab',
                borderColor: item.color,
                borderWidth: 1.5,
                backgroundColor: 'rgba(0, 0, 0, 0.2)',
                transition: 'all 0.2s',
                minHeight: 56,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
              }}
              onDragStart={(event) => onDragStart(event, item.type)}
              draggable
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.boxShadow = `0 0 8px ${item.color}`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              title={item.description}
            >
              <div style={{ color: item.color }}>{item.icon}</div>
              <Text size="11px" fw={500} ta="center" lineClamp={2} style={{ lineHeight: 1.2 }}>
                {item.label}
              </Text>
            </Paper>
          ))}
        </SimpleGrid>
      </Collapse>
    </Box>
  );
};

export const NodePalette = ({ onDragStart }: NodePaletteProps) => {
  const categories = Array.from(new Set(paletteItems.map((item) => item.category)));

  return (
    <Stack gap={0} style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden' }}>
      {categories.map((category, index) => (
        <CategorySection
          key={category}
          title={category}
          items={paletteItems.filter((item) => item.category === category)}
          onDragStart={onDragStart}
          defaultOpen={index === 0}
        />
      ))}
    </Stack>
  );
};
