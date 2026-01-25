import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppShell,
  Container,
  Title,
  TextInput,
  Button,
  Table,
  Badge,
  Group,
  ActionIcon,
  Select,
  Pagination,
  Text,
  Loader,
  Center,
} from '@mantine/core';
import { IconSearch, IconPlus, IconEdit, IconTrash } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { apiClient } from '../api/client';
import type { QuestSummary } from '../api/generated';

export const Dashboard = () => {
  const navigate = useNavigate();
  const [quests, setQuests] = useState<QuestSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadQuests = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.questsGet(
        page,
        20,
        search || undefined,
        typeFilter || undefined,
        undefined
      );
      
      // Handle both mock API (quests) and real API (items) response formats
      const responseData = response.data as { quests?: QuestSummary[]; items?: QuestSummary[]; total?: number };
      const questList = responseData.quests || responseData.items || [];
      const total = responseData.total || 0;
      setQuests(questList);
      setTotalPages(Math.ceil(total / 20));
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to load quests',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter]);

  useEffect(() => {
    loadQuests();
  }, [page, search, typeFilter, loadQuests]);

  const handleCreateQuest = () => {
    navigate('/editor/new');
  };

  const handleEditQuest = (questId: string) => {
    navigate(`/editor/${questId}`);
  };

  const handleDeleteQuest = async (questId: string) => {
    if (!confirm('Are you sure you want to delete this quest?')) return;

    try {
      await apiClient.questsQuestIdDelete(questId);
      notifications.show({
        title: 'Success',
        message: 'Quest deleted successfully',
        color: 'green',
      });
      loadQuests();
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to delete quest',
        color: 'red',
      });
    }
  };

  return (
    <AppShell header={{ height: 60 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Title order={3} c="gold">
            HyQuestUI - Quest Designer
          </Title>
          <Button leftSection={<IconPlus size={16} />} color="gold" onClick={handleCreateQuest}>
            New Quest
          </Button>
        </Group>
      </AppShell.Header>

      <AppShell.Main>
        <Container size="xl">
          <Group mb="md">
            <TextInput
              placeholder="Search quests..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftSection={<IconSearch size={16} />}
              style={{ flex: 1 }}
            />
            <Select
              placeholder="Filter by type"
              data={[
                { value: '', label: 'All Types' },
                { value: 'STATIC', label: 'Static' },
                { value: 'TEMPLATE', label: 'Template' },
                { value: 'GENERATED', label: 'Generated' },
              ]}
              value={typeFilter}
              onChange={setTypeFilter}
              clearable
              style={{ width: 200 }}
            />
          </Group>

          {loading ? (
            <Center p="xl">
              <Loader color="gold" />
            </Center>
          ) : quests.length === 0 ? (
            <Center p="xl">
              <Text c="dimmed">No quests found. Create your first quest to get started!</Text>
            </Center>
          ) : (
            <>
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Title</Table.Th>
                    <Table.Th>Type</Table.Th>
                    <Table.Th>Category</Table.Th>
                    <Table.Th>Author</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Updated</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {quests.map((quest) => (
                    <Table.Tr key={quest.id}>
                      <Table.Td>
                        <Text fw={500}>{quest.title}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge color={quest.type === 'STATIC' ? 'blue' : 'purple'}>
                          {quest.type}
                        </Badge>
                      </Table.Td>
                      <Table.Td>{quest.category}</Table.Td>
                      <Table.Td>{quest.author}</Table.Td>
                      <Table.Td>
                        {quest.isDraft ? (
                          <Badge color="gray">Draft</Badge>
                        ) : (
                          <Badge color="green">Published</Badge>
                        )}
                        {quest.isLocked && <Badge color="red" ml="xs">Locked</Badge>}
                      </Table.Td>
                      <Table.Td>{new Date(quest.updatedAt!).toLocaleDateString()}</Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <ActionIcon
                            color="blue"
                            variant="light"
                            onClick={() => handleEditQuest(quest.id!)}
                          >
                            <IconEdit size={16} />
                          </ActionIcon>
                          <ActionIcon
                            color="red"
                            variant="light"
                            onClick={() => handleDeleteQuest(quest.id!)}
                          >
                            <IconTrash size={16} />
                          </ActionIcon>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>

              <Group justify="center" mt="xl">
                <Pagination value={page} onChange={setPage} total={totalPages} color="gold" />
              </Group>
            </>
          )}
        </Container>
      </AppShell.Main>
    </AppShell>
  );
};
