import { Paper, Text } from '@mantine/core';

interface QuestNameOverlayProps {
  questName: string | null;
}

export const QuestNameOverlay = ({ questName }: QuestNameOverlayProps) => {
  if (!questName) return null;

  return (
    <Paper
      p="md"
      radius="md"
      style={{
        position: 'absolute',
        top: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
        border: '1px solid rgba(212, 175, 55, 0.3)',
        minWidth: 200,
        textAlign: 'center',
      }}
    >
      <Text size="lg" fw={600} c="gold">
        {questName}
      </Text>
    </Paper>
  );
};
