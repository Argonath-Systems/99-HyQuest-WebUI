import { Container, Title, Text, Button, Group, Center } from '@mantine/core';
import { useNavigate } from 'react-router-dom';

export const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Center style={{ minHeight: '100vh', backgroundColor: '#1a1a1a' }}>
      <Container>
        <div style={{ textAlign: 'center' }}>
          <Title order={1} size={120} c="gold">
            404
          </Title>
          <Title order={2} c="white" mt="md">
            Page not found
          </Title>
          <Text c="dimmed" size="lg" mt="md">
            The page you are looking for might have been removed, had its name changed, or is
            temporarily unavailable.
          </Text>
          <Group justify="center" mt="xl">
            <Button color="gold" onClick={() => navigate('/')}>
              Go to Dashboard
            </Button>
          </Group>
        </div>
      </Container>
    </Center>
  );
};
