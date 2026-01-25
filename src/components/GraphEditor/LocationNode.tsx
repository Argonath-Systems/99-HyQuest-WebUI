import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack, Badge } from '@mantine/core';
import { IconMapPin } from '@tabler/icons-react';

interface LocationNodeProps {
  data: {
    label: string;
    config?: {
      area?: string;
      radius?: number;
      showMarker?: boolean;
      coordinates?: { x: number; y: number; z: number };
    };
  };
  selected?: boolean;
}

export const LocationNode = memo(({ data, selected }: LocationNodeProps) => {
  return (
    <>
      <Handle type="target" position={Position.Left} style={{ background: '#7950f2', width: 8, height: 8 }} />
      <Paper
        p="sm"
        radius="md"
        withBorder
        style={{
          borderColor: selected ? '#d4af37' : '#7950f2',
          borderWidth: 2,
          backgroundColor: '#251a33',
          minWidth: 140,
        }}
      >
        <Stack gap="xs">
          <Group gap="xs">
            <IconMapPin size={16} color="#7950f2" />
            <Text fw={600} c="#7950f2" size="xs">
              LOCATION
            </Text>
          </Group>
          
          <Text fw={500} size="sm">
            {data.label}
          </Text>
          
          {data.config?.area && (
            <Badge color="violet" size="xs" variant="light">
              {data.config.area}
            </Badge>
          )}
          
          {data.config?.radius && (
            <Text size="xs" c="dimmed">
              Radius: {data.config.radius}m
            </Text>
          )}
        </Stack>
      </Paper>
      <Handle type="source" position={Position.Right} style={{ background: '#7950f2', width: 8, height: 8 }} />
    </>
  );
});

LocationNode.displayName = 'LocationNode';
