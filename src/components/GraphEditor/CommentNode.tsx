import { memo } from 'react';
import { Paper, Text, Textarea } from '@mantine/core';
import { IconNote } from '@tabler/icons-react';

interface CommentNodeProps {
  data: {
    label: string;
    config?: {
      text?: string;
    };
  };
  selected?: boolean;
}

export const CommentNode = memo(({ data, selected }: CommentNodeProps) => {
  return (
    <Paper
      p="md"
      radius="md"
      withBorder
      style={{
        borderColor: selected ? '#d4af37' : '#ffd43b',
        borderWidth: 2,
        borderStyle: 'dashed',
        backgroundColor: 'rgba(255, 212, 59, 0.05)',
        minWidth: 200,
        maxWidth: 300,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <IconNote size={16} color="#ffd43b" />
        <Text fw={600} c="#ffd43b" size="xs">
          COMMENT
        </Text>
      </div>
      
      <Text size="sm" c="dimmed" style={{ whiteSpace: 'pre-wrap' }}>
        {data.config?.text || data.label}
      </Text>
    </Paper>
  );
});

CommentNode.displayName = 'CommentNode';
