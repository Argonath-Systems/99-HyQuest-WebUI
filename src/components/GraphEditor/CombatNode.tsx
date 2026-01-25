import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack, Badge } from '@mantine/core';
import { IconSword } from '@tabler/icons-react';

interface CombatNodeProps {
  data: {
    label: string;
    config?: {
      target?: string;
      count?: number;
      isElite?: boolean;
      isBoss?: boolean;
    };
  };
  selected?: boolean;
}

export const CombatNode = memo(({ data, selected }: CombatNodeProps) => {
  const config = data.config || {};
  
  return (
    <>
      <Handle type="target" position={Position.Left} style={{ background: '#e03131', width: 8, height: 8 }} />
      <Paper
        p="sm"
        radius="md"
        withBorder
        style={{
          borderColor: selected ? '#d4af37' : '#e03131',
          borderWidth: 2,
          backgroundColor: '#2e1a1a',
          minWidth: 140,
        }}
      >
        <Stack gap="xs">
          <Group gap="xs">
            <IconSword size={16} color="#e03131" />
            <Text fw={600} c="#e03131" size="xs">
              COMBAT
            </Text>
          </Group>
          
          <Text fw={500} size="sm">
            {data.label}
          </Text>
          
          {config.target && (
            <Group gap="xs">
              <Badge color="red" size="xs" variant="light">
                {config.target}
              </Badge>
              {config.count && config.count > 1 && (
                <Badge color="red" size="xs" variant="filled">
                  x{config.count}
                </Badge>
              )}
            </Group>
          )}
          
          {config.isElite && (
            <Badge color="orange" size="xs" variant="filled">
              ELITE
            </Badge>
          )}
          
          {config.isBoss && (
            <Badge color="grape" size="xs" variant="filled">
              BOSS
            </Badge>
          )}
        </Stack>
      </Paper>
      <Handle type="source" position={Position.Right} style={{ background: '#e03131', width: 8, height: 8 }} />
    </>
  );
});

CombatNode.displayName = 'CombatNode';
