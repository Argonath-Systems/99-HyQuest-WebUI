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
        minWidth: 160,
      }}
    >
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
        style={{ background: '#22b8cf', width: 8, height: 8 }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: '#22b8cf', width: 8, height: 8 }}
      />
    </Paper>
  );
});

ObjectiveNode.displayName = 'ObjectiveNode';
