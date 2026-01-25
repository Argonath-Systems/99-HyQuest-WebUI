import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Title,
  TextInput,
  PasswordInput,
  Button,
  Text,
  Center,
  Stack,
  Alert,
  Badge,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconInfoCircle } from '@tabler/icons-react';
import { apiClient, setAuthToken } from '../api/client';
import { ENV, isPublicMode, isPrivateMode } from '../config/environment';

export const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      username: ENV.DEFAULT_USERNAME,
      password: ENV.DEFAULT_PASSWORD,
    },
    validate: {
      username: (value) => (value.length < 1 ? 'Username is required' : null),
      password: (value) => (value.length < 1 ? 'Password is required' : null),
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    try {
      const response = await apiClient.authLoginPost({
        username: values.username,
        password: values.password,
      });

      if (response.data.token) {
        setAuthToken(response.data.token);
        notifications.show({
          title: 'Success',
          message: 'Logged in successfully',
          color: 'green',
        });
        navigate('/');
      }
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Invalid credentials. Please try again.',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Center style={{ minHeight: '100vh', backgroundColor: '#1a1a1a' }}>
      <Container size={420}>
        <Paper withBorder shadow="md" p={30} radius="md">
          <Title order={2} ta="center" mb="md" c="gold">
            HyQuestUI
          </Title>
          <Text c="dimmed" size="sm" ta="center" mb="md">
            Quest Designer for Hytale
          </Text>

          {ENV.SHOW_MODE_INDICATOR && (
            <Center mb="xl">
              <Badge
                size="lg"
                variant={isPublicMode() ? 'outline' : 'filled'}
                color={isPublicMode() ? 'blue' : 'green'}
              >
                {isPublicMode() ? 'PUBLIC MODE' : 'PRIVATE MODE'}
              </Badge>
            </Center>
          )}

          {isPublicMode() && (
            <Alert
              icon={<IconInfoCircle />}
              title="Public Mode"
              color="blue"
              variant="light"
              mb="xl"
            >
              <Stack gap="xs">
                <Text size="sm">
                  Running in <strong>public mode</strong> with mock data. Any
                  credentials will work.
                </Text>
                <Text size="sm" c="dimmed">
                  To use a real Hytale server, set{' '}
                  <code>VITE_DEPLOYMENT_MODE=private</code> in your .env file.
                </Text>
              </Stack>
            </Alert>
          )}

          {isPrivateMode() && (
            <Alert
              icon={<IconInfoCircle />}
              title="Private Mode"
              color="green"
              variant="light"
              mb="xl"
            >
              <Text size="sm">
                Connected to Hytale server at{' '}
                <strong>{ENV.API_BASE_URL}</strong>
              </Text>
            </Alert>
          )}

          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Stack>
              <TextInput
                label="Username"
                placeholder="Your username"
                required
                {...form.getInputProps('username')}
              />

              <PasswordInput
                label="Password"
                placeholder="Your password"
                required
                {...form.getInputProps('password')}
              />

              <Button type="submit" fullWidth loading={loading} color="gold" mt="md">
                Sign in
              </Button>
            </Stack>
          </form>
        </Paper>
      </Container>
    </Center>
  );
};
