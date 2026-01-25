import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Stack, Text, Group, Badge } from '@mantine/core';
import { IconStar } from '@tabler/icons-react';

interface ReputationNodeProps {
  data: {
    label: string;
    config?: {
      faction?: string;
      amount?: number;
      operation?: 'GAIN' | 'LOSE' | 'SET';
      thresholds?: Array<{ level: string; amount: number }>;
    };
  };
  selected?: boolean;
}

export const ReputationNode = memo(({ data, selected }: ReputationNodeProps) => {
  const { label, config = {} } = data;
  const { faction = 'Unknown', amount = 0, operation = 'GAIN', thresholds } = config;

  const getOperationColor = () => {
    switch (operation) {
      case 'GAIN': return 'green';
      case 'LOSE': return 'red';
      case 'SET': return 'blue';
      default: return 'gray';
    }
  };

  const getOperationSymbol = () => {
    switch (operation) {
      case 'GAIN': return '+';
      case 'LOSE': return '-';
      case 'SET': return '=';
      default: return '';
    }
  };

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Paper
        p="md"
        radius="md"
        withBorder
        style={{
          borderColor: selected ? '#fab005' : '#845ef7',
          borderWidth: selected ? 2 : 1,
          backgroundColor: 'rgba(132, 94, 247, 0.1)',
          minWidth: 200,
          maxWidth: 300,
        }}
      >
        <Stack gap="xs">
          <Group gap="xs">
            <IconStar size={18} color="#845ef7" />
            <Text size="sm" fw={600} c="#845ef7">
              Reputation
            </Text>
          </Group>

          <Text size="xs" fw={500}>
            {label}
          </Text>

          {faction && (
            <Group gap="xs" wrap="nowrap">
              <Badge size="sm" color="violet" variant="light">
                {faction}
              </Badge>
              <Badge size="sm" color={getOperationColor()} variant="filled">
                {getOperationSymbol()}{Math.abs(amount)}
              </Badge>
            </Group>
          )}

          {thresholds && thresholds.length > 0 && (
            <Stack gap={4} mt="xs">
              <Text size="xs" c="dimmed" fw={500}>
                Reputation Levels:
              </Text>
              {thresholds.map((threshold, idx) => (
                <Group key={idx} gap="xs" justify="space-between">
                  <Text size="xs" c="dimmed">
                    {threshold.level}
                  </Text>
                  <Text size="xs" c="dimmed" fw={500}>
                    {threshold.amount}
                  </Text>
                </Group>
              ))}
            </Stack>
          )}
        </Stack>
      </Paper>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
});

ReputationNode.displayName = 'ReputationNode';
