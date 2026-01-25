import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paper, Text, Group, Stack } from '@mantine/core';
import { IconGift, IconCoin, IconStar } from '@tabler/icons-react';

interface RewardNodeProps {
  data: {
    label: string;
    config?: {
      type?: string;
      amount?: number;
      item?: string;
    };
  };
  selected?: boolean;
}

const getRewardIcon = (type?: string) => {
  switch (type) {
    case 'currency':
      return <IconCoin size={16} />;
    case 'xp':
      return <IconStar size={16} />;
    default:
      return <IconGift size={16} />;
  }
};

export const RewardNode = memo(({ data, selected }: RewardNodeProps) => {
  return (
    <Paper
      p="sm"
      radius="md"
      withBorder
      style={{
        borderColor: selected ? '#fff' : '#d4af37',
        borderWidth: 2,
        backgroundColor: '#2e2a1f',
        minWidth: 140,
      }}
    >
      <Stack gap="xs">
        <Group gap="xs">
          {getRewardIcon(data.config?.type)}
          <Text fw={600} c="#d4af37" size="xs">
            REWARD
          </Text>
        </Group>
        
        <Text fw={500} size="sm">
          {data.label}
        </Text>
        
        {data.config?.amount && (
          <Text size="xs" c="#d4af37">
            {data.config.type === 'currency' && '💰 '}
            {data.config.type === 'xp' && '⭐ '}
            {data.config.amount}
            {data.config.item && ` ${data.config.item}`}
          </Text>
        )}
      </Stack>
      
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#d4af37', width: 8, height: 8 }}
      />
    </Paper>
  );
});

RewardNode.displayName = 'RewardNode';
