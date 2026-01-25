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
        minWidth: 200,
        position: 'relative',
      }}
    >
      {/* Input Port Label */}
      <div
        style={{
          position: 'absolute',
          left: -8,
          top: '50%',
          transform: 'translateY(-50%)',
          fontSize: 10,
          color: '#339af0',
          fontWeight: 600,
          writingMode: 'vertical-rl',
          textOrientation: 'mixed',
        }}
      >
        IN
      </div>
      
      {/* Output Port Label */}
      <div
        style={{
          position: 'absolute',
          right: -8,
          top: '50%',
          transform: 'translateY(-50%)',
          fontSize: 10,
          color: '#339af0',
          fontWeight: 600,
          writingMode: 'vertical-rl',
          textOrientation: 'mixed',
        }}
      >
        OUT
      </div>
      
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
      
      {/* Input Handle (Left - Requirements) */}
      <Handle
        type="target"
        position={Position.Left}
        style={{ 
          background: '#339af0',
          width: 12,
          height: 12,
          border: '2px solid #1a2332',
          boxShadow: '0 0 8px rgba(51, 154, 240, 0.6)',
        }}
      />
      
      {/* Output Handle (Right - Completion) */}
      <Handle
        type="source"
        position={Position.Right}
        style={{ 
          background: '#51cf66',
          width: 12,
          height: 12,
          border: '2px solid #1a2332',
          boxShadow: '0 0 8px rgba(81, 207, 102, 0.6)',
        }}
      />
    </Paper>
  );
});

StageNode.displayName = 'StageNode';
