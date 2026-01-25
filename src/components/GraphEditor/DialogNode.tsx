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
          <Stack gap={8} mt="xs">
            {options.map((option) => (
              <Paper 
                key={option.id} 
                p={6}
                withBorder
                style={{
                  borderColor: '#f06595',
                  backgroundColor: 'rgba(240, 101, 149, 0.1)',
                  position: 'relative',
                }}
              >
                <Text size="xs" c="#f06595" lineClamp={1} pr={20}>
                  {option.text}
                </Text>
                <Handle
                  type="source"
                  position={Position.Right}
                  id={option.id}
                  style={{
                    background: '#f06595',
                    width: 10,
                    height: 10,
                    position: 'absolute',
                    right: -5,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: '2px solid #2e1a25',
                  }}
                  title={`Choice: ${option.text}`}
                />
              </Paper>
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
