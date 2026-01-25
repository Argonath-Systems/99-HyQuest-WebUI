import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack, Badge } from '@mantine/core';
import { IconClock } from '@tabler/icons-react';

interface TimerNodeProps {
  data: {
    label: string;
    config?: {
      duration?: number;
      warning?: string;
      onExpire?: string;
    };
  };
  selected?: boolean;
}

export const TimerNode = memo(({ data, selected }: TimerNodeProps) => {
  const duration = data.config?.duration || 0;
  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;
  
  return (
    <>
      <Handle type="target" position={Position.Left} style={{ background: '#22b8cf', width: 8, height: 8 }} />
      <Paper
        p="sm"
        radius="md"
        withBorder
        style={{
          borderColor: selected ? '#d4af37' : '#22b8cf',
          borderWidth: 2,
          backgroundColor: '#1a2e2e',
          minWidth: 140,
        }}
      >
        <Stack gap="xs">
          <Group gap="xs">
            <IconClock size={16} color="#22b8cf" />
            <Text fw={600} c="#22b8cf" size="xs">
              TIMER
            </Text>
          </Group>
          
          <Text fw={500} size="sm">
            {data.label}
          </Text>
          
          {duration > 0 && (
            <Badge color="cyan" size="sm" variant="filled">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </Badge>
          )}
          
          {data.config?.warning && (
            <Text size="xs" c="dimmed" lineClamp={2}>
              {data.config.warning}
            </Text>
          )}
        </Stack>
      </Paper>
      <Handle type="source" position={Position.Right} style={{ background: '#22b8cf', width: 8, height: 8 }} />
      {data.config?.onExpire && (
        <Handle
          type="source"
          position={Position.Bottom}
          id="expired"
          style={{ background: '#fa5252', width: 8, height: 8 }}
          title="Time expired"
        />
      )}
    </>
  );
});

TimerNode.displayName = 'TimerNode';
