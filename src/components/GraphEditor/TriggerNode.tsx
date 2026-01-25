import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack, Badge } from '@mantine/core';
import { IconBolt } from '@tabler/icons-react';

interface TriggerNodeProps {
  data: {
    label: string;
    config?: {
      type?: string;
      event?: string;
    };
  };
  selected?: boolean;
}

export const TriggerNode = memo(({ data, selected }: TriggerNodeProps) => {
  return (
    <Paper
      p="sm"
      radius="md"
      withBorder
      style={{
        borderColor: selected ? '#d4af37' : '#9775fa',
        borderWidth: 2,
        backgroundColor: '#25203a',
        minWidth: 140,
      }}
    >
      <Stack gap="xs">
        <Group gap="xs">
          <IconBolt size={16} color="#9775fa" />
          <Text fw={600} c="#9775fa" size="xs">
            TRIGGER
          </Text>
        </Group>
        
        <Text fw={500} size="sm">
          {data.label}
        </Text>
        
        {data.config?.type && (
          <Badge color="violet" size="xs" variant="light">
            {data.config.type}
          </Badge>
        )}
        
        {data.config?.event && (
          <Text size="xs" c="dimmed" lineClamp={1}>
            {data.config.event}
          </Text>
        )}
      </Stack>
      
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: '#9775fa', width: 8, height: 8 }}
      />
    </Paper>
  );
});

TriggerNode.displayName = 'TriggerNode';
