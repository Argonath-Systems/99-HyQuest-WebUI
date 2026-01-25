import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack } from '@mantine/core';
import { IconCircleDot } from '@tabler/icons-react';

interface StageNodeProps {
  data: {
    label: string;
    config?: {
      description?: string;
    };
  };
  selected?: boolean;
}

export const StageNode = memo(({ data, selected }: StageNodeProps) => {
  return (
    <Paper
      p="md"
      radius="md"
      withBorder
      style={{
        borderColor: selected ? '#d4af37' : '#339af0',
        borderWidth: 2,
        backgroundColor: '#1a2332',
        minWidth: 180,
      }}
    >
      <Stack gap="xs">
        <Group gap="xs">
          <IconCircleDot size={18} color="#339af0" />
          <Text fw={600} c="#339af0" size="xs">
            STAGE
          </Text>
        </Group>
        
        <Text fw={500} size="sm">
          {data.label}
        </Text>
        
        {data.config?.description && (
          <Text size="xs" c="dimmed" lineClamp={2}>
            {data.config.description}
          </Text>
        )}
      </Stack>
      
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#339af0', width: 8, height: 8 }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: '#339af0', width: 8, height: 8 }}
      />
    </Paper>
  );
});

StageNode.displayName = 'StageNode';
