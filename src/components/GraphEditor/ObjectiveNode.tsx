import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack, Badge } from '@mantine/core';
import { IconTarget, IconSword, IconBasket, IconWalk } from '@tabler/icons-react';

interface ObjectiveNodeProps {
  data: {
    label: string;
    config?: {
      type?: string;
      target?: string;
      count?: number;
    };
  };
  selected?: boolean;
}

const getObjectiveIcon = (type?: string) => {
  switch (type) {
    case 'kill':
      return <IconSword size={16} />;
    case 'gather':
      return <IconBasket size={16} />;
    case 'explore':
      return <IconWalk size={16} />;
    default:
      return <IconTarget size={16} />;
  }
};

export const ObjectiveNode = memo(({ data, selected }: ObjectiveNodeProps) => {
  return (
    <Paper
      p="sm"
      radius="md"
      withBorder
      style={{
        borderColor: selected ? '#d4af37' : '#22b8cf',
        borderWidth: 2,
        backgroundColor: '#1a2d2e',
        minWidth: 180,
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
          color: '#22b8cf',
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
          color: '#22b8cf',
          fontWeight: 600,
          writingMode: 'vertical-rl',
          textOrientation: 'mixed',
        }}
      >
        OUT
      </div>
      
      <Stack gap="xs">
        <Group gap="xs">
          {getObjectiveIcon(data.config?.type)}
          <Text fw={600} c="#22b8cf" size="xs">
            OBJECTIVE
          </Text>
        </Group>
        
        <Text fw={500} size="sm">
          {data.label}
        </Text>
        
        {data.config?.type && (
          <Badge color="cyan" size="xs" variant="light">
            {data.config.type}
          </Badge>
        )}
        
        {data.config?.target && data.config?.count && (
          <Text size="xs" c="dimmed">
            {data.config.count}x {data.config.target}
          </Text>
        )}
      </Stack>
      
      <Handle
        type="target"
        position={Position.Left}
        style={{ 
          background: '#22b8cf',
          width: 12,
          height: 12,
          border: '2px solid #1a2d2e',
          boxShadow: '0 0 8px rgba(34, 184, 207, 0.6)',
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{ 
          background: '#51cf66',
          width: 12,
          height: 12,
          border: '2px solid #1a2d2e',
          boxShadow: '0 0 8px rgba(81, 207, 102, 0.6)',
        }}
      />
    </Paper>
  );
});

ObjectiveNode.displayName = 'ObjectiveNode';
