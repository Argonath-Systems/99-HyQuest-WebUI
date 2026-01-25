import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack } from '@mantine/core';
import { IconGitBranch } from '@tabler/icons-react';

interface ConditionNodeProps {
  data: {
    label: string;
    config?: {
      type?: string;
      requirement?: string;
    };
  };
  selected?: boolean;
}

export const ConditionNode = memo(({ data, selected }: ConditionNodeProps) => {
  return (
    <Paper
      p="sm"
      radius="md"
      withBorder
      style={{
        borderColor: selected ? '#d4af37' : '#ff922b',
        borderWidth: 2,
        backgroundColor: '#2e231a',
        minWidth: 140,
        position: 'relative',
      }}
    >
      <Stack gap="xs">
        <Group gap="xs">
          <IconGitBranch size={16} color="#ff922b" />
          <Text fw={600} c="#ff922b" size="xs">
            CONDITION
          </Text>
        </Group>
        
        <Text fw={500} size="sm">
          {data.label}
        </Text>
        
        {data.config?.requirement && (
          <Text size="xs" c="dimmed" lineClamp={1}>
            {data.config.requirement}
          </Text>
        )}

        {/* Branch labels */}
        <Stack gap={8} mt={4}>
          <Group gap={4} justify="flex-end">
            <Text size="10px" c="#51cf66" fw={600}>
              TRUE
            </Text>
            <Handle
              type="source"
              position={Position.Right}
              id="true"
              style={{
                background: '#51cf66',
                width: 8,
                height: 8,
                position: 'relative',
                right: -16,
                top: 0,
                transform: 'none',
              }}
              title="Condition is true"
            />
          </Group>
          <Group gap={4} justify="flex-end">
            <Text size="10px" c="#fa5252" fw={600}>
              FALSE
            </Text>
            <Handle
              type="source"
              position={Position.Right}
              id="false"
              style={{
                background: '#fa5252',
                width: 8,
                height: 8,
                position: 'relative',
                right: -16,
                top: 0,
                transform: 'none',
              }}
              title="Condition is false"
            />
          </Group>
        </Stack>
      </Stack>
      
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#ff922b', width: 8, height: 8 }}
      />
    </Paper>
  );
});

ConditionNode.displayName = 'ConditionNode';
