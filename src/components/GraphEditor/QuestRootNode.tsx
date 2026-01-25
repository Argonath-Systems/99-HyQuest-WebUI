import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Badge, Group, Stack } from '@mantine/core';
import { IconRocket } from '@tabler/icons-react';

interface QuestRootNodeProps {
  data: {
    label: string;
    config?: {
      frequency?: string;
      cooldown?: number;
    };
  };
  selected?: boolean;
}

export const QuestRootNode = memo(({ data, selected }: QuestRootNodeProps) => {
  return (
    <Paper
      p="md"
      radius="md"
      withBorder
      style={{
        borderColor: selected ? '#d4af37' : '#51cf66',
        borderWidth: 2,
        backgroundColor: '#1f2e1f',
        minWidth: 200,
      }}
    >
      <Stack gap="xs">
        <Group gap="xs">
          <IconRocket size={20} color="#51cf66" />
          <Text fw={600} c="#51cf66" size="sm">
            QUEST ROOT
          </Text>
        </Group>
        
        <Text fw={500} size="md">
          {data.label}
        </Text>
        
        {data.config?.frequency && (
          <Badge color="green" size="sm" variant="light">
            {data.config.frequency}
          </Badge>
        )}
        
        {data.config?.cooldown && (
          <Text size="xs" c="dimmed">
            Cooldown: {data.config.cooldown}m
          </Text>
        )}
      </Stack>
      
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: '#51cf66', width: 10, height: 10 }}
      />
    </Paper>
  );
});

QuestRootNode.displayName = 'QuestRootNode';
