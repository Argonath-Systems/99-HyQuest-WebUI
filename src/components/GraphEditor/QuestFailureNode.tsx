import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack } from '@mantine/core';
import { IconCircleX } from '@tabler/icons-react';

interface QuestFailureNodeProps {
  data: {
    label: string;
    config?: {
      message?: string;
      reason?: string;
    };
  };
  selected?: boolean;
}

export const QuestFailureNode = memo(({ data, selected }: QuestFailureNodeProps) => {
  return (
    <Paper
      p="sm"
      radius="md"
      withBorder
      style={{
        borderColor: selected ? '#fff' : '#fa5252',
        borderWidth: 2,
        backgroundColor: '#2e1a1a',
        minWidth: 140,
      }}
    >
      <Stack gap="xs">
        <Group gap="xs">
          <IconCircleX size={16} color="#fa5252" />
          <Text fw={600} c="#fa5252" size="xs">
            FAILURE
          </Text>
        </Group>
        
        <Text fw={500} size="sm">
          {data.label}
        </Text>
        
        {data.config?.reason && (
          <Text size="xs" c="dimmed" lineClamp={2}>
            {data.config.reason}
          </Text>
        )}
        
        {data.config?.message && (
          <Text size="xs" c="#fa5252" lineClamp={2}>
            {data.config.message}
          </Text>
        )}
      </Stack>
      
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#fa5252', width: 8, height: 8 }}
      />
    </Paper>
  );
});

QuestFailureNode.displayName = 'QuestFailureNode';
