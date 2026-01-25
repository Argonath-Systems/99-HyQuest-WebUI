import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack, Badge } from '@mantine/core';
import { IconMessages } from '@tabler/icons-react';

interface DialogNodeProps {
  data: {
    label: string;
    config?: {
      speakerId?: string;
      text?: string;
      options?: Array<{ id: string; text: string }>;
    };
  };
  selected?: boolean;
}

export const DialogNode = memo(({ data, selected }: DialogNodeProps) => {
  return (
    <Paper
      p="sm"
      radius="md"
      withBorder
      style={{
        borderColor: selected ? '#d4af37' : '#f06595',
        borderWidth: 2,
        backgroundColor: '#2e1a25',
        minWidth: 160,
      }}
    >
      <Stack gap="xs">
        <Group gap="xs">
          <IconMessages size={16} color="#f06595" />
          <Text fw={600} c="#f06595" size="xs">
            DIALOG
          </Text>
        </Group>
        
        <Text fw={500} size="sm">
          {data.label}
        </Text>
        
        {data.config?.speakerId && (
          <Badge color="pink" size="xs" variant="light">
            {data.config.speakerId}
          </Badge>
        )}
        
        {data.config?.text && (
          <Text size="xs" c="dimmed" lineClamp={2}>
            {data.config.text}
          </Text>
        )}
        
        {data.config?.options && data.config.options.length > 0 && (
          <Text size="xs" c="dimmed">
            {data.config.options.length} choice(s)
          </Text>
        )}
      </Stack>
      
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#f06595', width: 8, height: 8 }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: '#f06595', width: 8, height: 8 }}
      />
    </Paper>
  );
});

DialogNode.displayName = 'DialogNode';
