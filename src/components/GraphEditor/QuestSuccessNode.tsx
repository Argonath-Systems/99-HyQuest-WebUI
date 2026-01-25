import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack } from '@mantine/core';
import { IconCircleCheck } from '@tabler/icons-react';

interface QuestSuccessNodeProps {
  data: {
    label: string;
    config?: {
      message?: string;
    };
  };
  selected?: boolean;
}

export const QuestSuccessNode = memo(({ data, selected }: QuestSuccessNodeProps) => {
  return (
    <Paper
      p="sm"
      radius="md"
      withBorder
      style={{
        borderColor: selected ? '#fff' : '#51cf66',
        borderWidth: 2,
        backgroundColor: '#1a2e1a',
        minWidth: 140,
      }}
    >
      <Stack gap="xs">
        <Group gap="xs">
          <IconCircleCheck size={16} color="#51cf66" />
          <Text fw={600} c="#51cf66" size="xs">
            SUCCESS
          </Text>
        </Group>
        
        <Text fw={500} size="sm">
          {data.label}
        </Text>
        
        {data.config?.message && (
          <Text size="xs" c="dimmed" lineClamp={2}>
            {data.config.message}
          </Text>
        )}
      </Stack>
      
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#51cf66', width: 8, height: 8 }}
      />
    </Paper>
  );
});

QuestSuccessNode.displayName = 'QuestSuccessNode';
