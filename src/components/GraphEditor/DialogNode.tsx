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
  const options = data.config?.options || [];
  const hasOptions = options.length > 0;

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
        
        {hasOptions && (
          <Stack gap={4}>
            {options.map((option) => (
              <Group key={option.id} gap={4} justify="space-between">
                <Text size="xs" c="dimmed" lineClamp={1}>
                  {option.text}
                </Text>
                <Handle
                  type="source"
                  position={Position.Right}
                  id={`option-${option.id}`}
                  style={{
                    background: '#f06595',
                    width: 8,
                    height: 8,
                    position: 'relative',
                    right: -16,
                    top: 0,
                    transform: 'none',
                  }}
                  title={`Choice: ${option.text}`}
                />
              </Group>
            ))}
          </Stack>
        )}
      </Stack>
      
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#f06595', width: 8, height: 8 }}
      />
      
      {!hasOptions && (
        <Handle
          type="source"
          position={Position.Right}
          style={{ background: '#f06595', width: 8, height: 8 }}
        />
      )}
    </Paper>
  );
});

DialogNode.displayName = 'DialogNode';
