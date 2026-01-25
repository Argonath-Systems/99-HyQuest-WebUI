import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';

interface CheckNodeProps {
  data: {
    label: string;
    config?: {
      condition?: string;
      requirement?: string;
    };
  };
  selected?: boolean;
}

export const CheckNode = memo(({ data, selected }: CheckNodeProps) => {
  return (
    <>
      <Handle type="target" position={Position.Left} style={{ background: '#15aabf', width: 8, height: 8 }} />
      <Paper
        p="sm"
        radius="md"
        withBorder
        style={{
          borderColor: selected ? '#d4af37' : '#15aabf',
          borderWidth: 2,
          backgroundColor: '#1a2833',
          minWidth: 140,
          position: 'relative',
        }}
      >
        <Stack gap="xs">
          <Group gap="xs">
            <IconCheck size={16} color="#15aabf" />
            <Text fw={600} c="#15aabf" size="xs">
              CHECK
            </Text>
          </Group>
          
          <Text fw={500} size="sm">
            {data.label}
          </Text>
          
          {data.config?.condition && (
            <Text size="xs" c="dimmed" lineClamp={2}>
              {data.config.condition}
            </Text>
          )}

          {/* Branch outputs for true/false/valid/invalid */}
          <Stack gap={8} mt={4}>
            <Group gap={4} justify="flex-end">
              <Text size="10px" c="#51cf66" fw={600}>
                PASS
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
                title="Check passed"
              />
            </Group>
            <Group gap={4} justify="flex-end">
              <Text size="10px" c="#fa5252" fw={600}>
                FAIL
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
                title="Check failed"
              />
            </Group>
          </Stack>
        </Stack>
      </Paper>
      {/* Additional handles for alternate IDs used in examples */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="valid"
        style={{ background: '#51cf66', width: 0, height: 0, opacity: 0 }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="invalid"
        style={{ background: '#fa5252', width: 0, height: 0, opacity: 0 }}
      />
    </>
  );
});

CheckNode.displayName = 'CheckNode';
