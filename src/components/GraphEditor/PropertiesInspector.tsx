import { useEffect } from 'react';
import { Stack, TextInput, Textarea, Select, NumberInput, Button, Text, Divider, Paper, Group, Badge } from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconTrash } from '@tabler/icons-react';
import type { Node } from '@xyflow/react';

interface PropertiesInspectorProps {
  selectedNode: Node | null;
  onUpdateNode: (nodeId: string, data: Record<string, unknown>) => void;
  onDeleteNode: (nodeId: string) => void;
}

export const PropertiesInspector = ({ selectedNode, onUpdateNode, onDeleteNode }: PropertiesInspectorProps) => {
  const form = useForm({
    initialValues: {
      label: '',
      description: '',
      type: '',
      target: '',
      count: 1,
      amount: 0,
      frequency: 'ONCE',
      cooldown: 0,
      speakerId: '',
      text: '',
      requirement: '',
      event: '',
    },
  });

  useEffect(() => {
    if (selectedNode) {
      const data = selectedNode.data as Record<string, unknown>;
      const config = (data.config || {}) as Record<string, unknown>;
      
      form.setValues({
        label: (data.label as string) || '',
        description: (config.description as string) || '',
        type: (config.type as string) || '',
        target: (config.target as string) || '',
        count: (config.count as number) || 1,
        amount: (config.amount as number) || 0,
        frequency: (config.frequency as string) || 'ONCE',
        cooldown: (config.cooldown as number) || 0,
        speakerId: (config.speakerId as string) || '',
        text: (config.text as string) || '',
        requirement: (config.requirement as string) || '',
        event: (config.event as string) || '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNode?.id]);

  const handleSubmit = (values: typeof form.values) => {
    if (!selectedNode) return;

    const config: Record<string, unknown> = {};
    
    // Add relevant config based on node type
    if (selectedNode.type === 'questRoot') {
      config.frequency = values.frequency;
      config.cooldown = values.cooldown;
    } else if (selectedNode.type === 'stage') {
      config.description = values.description;
    } else if (selectedNode.type === 'objective') {
      config.type = values.type;
      config.target = values.target;
      config.count = values.count;
    } else if (selectedNode.type === 'reward') {
      config.type = values.type;
      config.amount = values.amount;
      config.item = values.target;
    } else if (selectedNode.type === 'condition') {
      config.type = values.type;
      config.requirement = values.requirement;
    } else if (selectedNode.type === 'trigger') {
      config.type = values.type;
      config.event = values.event;
    } else if (selectedNode.type === 'dialog') {
      config.speakerId = values.speakerId;
      config.text = values.text;
    }

    onUpdateNode(selectedNode.id, {
      ...selectedNode.data,
      label: values.label,
      config,
    });
  };

  if (!selectedNode) {
    return (
      <Paper p="md" h="100%">
        <Text c="dimmed" ta="center" mt="xl">
          Select a node to edit its properties
        </Text>
      </Paper>
    );
  }

  return (
    <Paper p="md" h="100%" style={{ overflow: 'auto' }}>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Group justify="space-between" align="center">
            <div>
              <Text fw={600} size="lg">
                Properties
              </Text>
              <Badge color="blue" size="sm" mt={4}>
                {selectedNode.type}
              </Badge>
            </div>
            <Button
              color="red"
              variant="light"
              size="xs"
              leftSection={<IconTrash size={14} />}
              onClick={() => onDeleteNode(selectedNode.id)}
            >
              Delete
            </Button>
          </Group>

          <Divider />

          <TextInput
            label="Label"
            placeholder="Enter node label"
            required
            {...form.getInputProps('label')}
          />

          {/* Quest Root specific fields */}
          {selectedNode.type === 'questRoot' && (
            <>
              <Select
                label="Frequency"
                data={[
                  { value: 'ONCE', label: 'Once' },
                  { value: 'DAILY', label: 'Daily' },
                  { value: 'WEEKLY', label: 'Weekly' },
                  { value: 'REPEATABLE', label: 'Repeatable' },
                ]}
                {...form.getInputProps('frequency')}
              />
              <NumberInput
                label="Cooldown (minutes)"
                min={0}
                {...form.getInputProps('cooldown')}
              />
            </>
          )}

          {/* Stage specific fields */}
          {selectedNode.type === 'stage' && (
            <Textarea
              label="Description"
              placeholder="Stage description"
              rows={3}
              {...form.getInputProps('description')}
            />
          )}

          {/* Objective specific fields */}
          {selectedNode.type === 'objective' && (
            <>
              <Select
                label="Objective Type"
                data={[
                  { value: 'kill', label: 'Kill' },
                  { value: 'gather', label: 'Gather' },
                  { value: 'deliver', label: 'Deliver' },
                  { value: 'explore', label: 'Explore' },
                  { value: 'craft', label: 'Craft' },
                  { value: 'interact', label: 'Interact' },
                ]}
                {...form.getInputProps('type')}
              />
              <TextInput
                label="Target"
                placeholder="Entity or item ID"
                {...form.getInputProps('target')}
              />
              <NumberInput
                label="Count"
                min={1}
                {...form.getInputProps('count')}
              />
            </>
          )}

          {/* Reward specific fields */}
          {selectedNode.type === 'reward' && (
            <>
              <Select
                label="Reward Type"
                data={[
                  { value: 'item', label: 'Item' },
                  { value: 'currency', label: 'Currency' },
                  { value: 'xp', label: 'Experience' },
                ]}
                {...form.getInputProps('type')}
              />
              <NumberInput
                label="Amount"
                min={0}
                {...form.getInputProps('amount')}
              />
              {form.values.type === 'item' && (
                <TextInput
                  label="Item ID"
                  placeholder="hytale:item_id"
                  {...form.getInputProps('target')}
                />
              )}
            </>
          )}

          {/* Condition specific fields */}
          {selectedNode.type === 'condition' && (
            <>
              <Select
                label="Condition Type"
                data={[
                  { value: 'level', label: 'Level Requirement' },
                  { value: 'item', label: 'Has Item' },
                  { value: 'quest', label: 'Quest Completed' },
                  { value: 'faction', label: 'Faction Standing' },
                ]}
                {...form.getInputProps('type')}
              />
              <TextInput
                label="Requirement"
                placeholder="Requirement details"
                {...form.getInputProps('requirement')}
              />
            </>
          )}

          {/* Trigger specific fields */}
          {selectedNode.type === 'trigger' && (
            <>
              <Select
                label="Trigger Type"
                data={[
                  { value: 'location', label: 'Location' },
                  { value: 'npc_interact', label: 'NPC Interaction' },
                  { value: 'item_pickup', label: 'Item Pickup' },
                  { value: 'time', label: 'Time-based' },
                ]}
                {...form.getInputProps('type')}
              />
              <TextInput
                label="Event"
                placeholder="Event details"
                {...form.getInputProps('event')}
              />
            </>
          )}

          {/* Dialog specific fields */}
          {selectedNode.type === 'dialog' && (
            <>
              <TextInput
                label="Speaker ID"
                placeholder="NPC entity ID"
                {...form.getInputProps('speakerId')}
              />
              <Textarea
                label="Dialog Text"
                placeholder="What the NPC says..."
                rows={4}
                {...form.getInputProps('text')}
              />
            </>
          )}

          <Button type="submit" color="gold" fullWidth mt="md">
            Apply Changes
          </Button>
        </Stack>
      </form>
    </Paper>
  );
};
