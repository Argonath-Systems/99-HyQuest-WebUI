import { Modal, Stack, TextInput, Button, Group, JsonInput, Textarea, NumberInput, Select, Switch, Tabs } from '@mantine/core';
import { useState, useEffect } from 'react';
import type { Node } from '@xyflow/react';

interface NodePropertiesModalProps {
  opened: boolean;
  onClose: () => void;
  node: Node | null;
  onUpdate: (nodeId: string, data: any) => void;
  onDelete: (nodeId: string) => void;
}

export const NodePropertiesModal = ({ 
  opened, 
  onClose, 
  node, 
  onUpdate, 
  onDelete 
}: NodePropertiesModalProps) => {
  const [label, setLabel] = useState('');
  const [config, setConfig] = useState('{}');
  const [viewMode, setViewMode] = useState<'form' | 'json'>('form');
  
  // Form fields for different node types
  const [formFields, setFormFields] = useState<Record<string, any>>({});

  useEffect(() => {
    if (node) {
      setLabel(String(node.data.label || ''));
      const nodeConfig = node.data.config || {};
      setConfig(JSON.stringify(nodeConfig, null, 2));
      setFormFields(nodeConfig);
    }
  }, [node]);

  const handleSave = () => {
    if (!node) return;

    try {
      const finalConfig = viewMode === 'json' ? JSON.parse(config) : formFields;
      onUpdate(node.id, {
        ...node.data,
        label,
        config: finalConfig,
      });
      onClose();
    } catch (error) {
      alert('Invalid JSON in configuration');
    }
  };

  const handleDelete = () => {
    if (!node) return;
    if (confirm(`Delete node "${node.data.label || node.type}"?`)) {
      onDelete(node.id);
      onClose();
    }
  };

  const updateFormField = (key: string, value: any) => {
    const updated = { ...formFields, [key]: value };
    setFormFields(updated);
    setConfig(JSON.stringify(updated, null, 2));
  };

  const renderFormFields = () => {
    if (!node) return null;

    switch (node.type) {
      case 'objective':
        return (
          <>
            <Select
              label="Type"
              placeholder="Select objective type"
              value={formFields.type || ''}
              onChange={(value) => updateFormField('type', value)}
              data={[
                { value: 'gather', label: 'Gather Items' },
                { value: 'kill', label: 'Kill Enemies' },
                { value: 'reach', label: 'Reach Location' },
                { value: 'interact', label: 'Interact with Object' },
              ]}
            />
            <TextInput
              label="Target"
              placeholder="e.g., stone, wolf, location_id"
              value={formFields.target || ''}
              onChange={(e) => updateFormField('target', e.target.value)}
            />
            <NumberInput
              label="Count"
              placeholder="Required amount"
              value={formFields.count || 1}
              onChange={(value) => updateFormField('count', value)}
              min={1}
            />
          </>
        );

      case 'dialog':
        return (
          <>
            <TextInput
              label="NPC ID"
              placeholder="e.g., elder_marcus"
              value={formFields.npc || formFields.speakerId || ''}
              onChange={(e) => updateFormField('speakerId', e.target.value)}
            />
            <Textarea
              label="Dialog Text"
              placeholder="What the NPC says..."
              value={formFields.text || ''}
              onChange={(e) => updateFormField('text', e.target.value)}
              minRows={3}
            />
            <Textarea
              label="Choices (JSON Array)"
              placeholder='[{"id": "1", "text": "Option 1", "next": "accept"}]'
              value={JSON.stringify(formFields.choices || [], null, 2)}
              onChange={(e) => {
                try {
                  updateFormField('choices', JSON.parse(e.target.value));
                } catch {}
              }}
              minRows={4}
            />
          </>
        );

      case 'condition':
        return (
          <>
            <Select
              label="Condition Type"
              value={formFields.type || ''}
              onChange={(value) => updateFormField('type', value)}
              data={[
                { value: 'level', label: 'Player Level' },
                { value: 'item', label: 'Has Item' },
                { value: 'quest', label: 'Quest Completed' },
                { value: 'flag', label: 'World Flag' },
              ]}
            />
            <TextInput
              label="Requirement"
              placeholder="Condition details"
              value={formFields.requirement || ''}
              onChange={(e) => updateFormField('requirement', e.target.value)}
            />
          </>
        );

      case 'reward':
        return (
          <>
            <Select
              label="Reward Type"
              value={formFields.type || ''}
              onChange={(value) => updateFormField('type', value)}
              data={[
                { value: 'item', label: 'Item' },
                { value: 'xp', label: 'Experience' },
                { value: 'currency', label: 'Currency' },
              ]}
            />
            <TextInput
              label="Item/Currency ID"
              placeholder="e.g., gold_coins"
              value={formFields.item || ''}
              onChange={(e) => updateFormField('item', e.target.value)}
            />
            <NumberInput
              label="Amount"
              value={formFields.amount || 1}
              onChange={(value) => updateFormField('amount', value)}
              min={1}
            />
          </>
        );

      case 'questRoot':
        return (
          <>
            <Select
              label="Frequency"
              value={formFields.frequency || 'ONCE'}
              onChange={(value) => updateFormField('frequency', value)}
              data={[
                { value: 'ONCE', label: 'One Time' },
                { value: 'DAILY', label: 'Daily' },
                { value: 'WEEKLY', label: 'Weekly' },
                { value: 'REPEATABLE', label: 'Repeatable' },
              ]}
            />
            <NumberInput
              label="Cooldown (seconds)"
              value={formFields.cooldown || 0}
              onChange={(value) => updateFormField('cooldown', value)}
              min={0}
            />
          </>
        );

      case 'timer':
        return (
          <>
            <NumberInput
              label="Duration (seconds)"
              value={formFields.duration || 60}
              onChange={(value) => updateFormField('duration', value)}
              min={1}
            />
            <Switch
              label="Show Timer UI"
              checked={formFields.showTimer ?? true}
              onChange={(e) => updateFormField('showTimer', e.currentTarget.checked)}
            />
          </>
        );

      case 'party':
        return (
          <>
            <NumberInput
              label="Min Players"
              value={formFields.minPlayers || 1}
              onChange={(value) => updateFormField('minPlayers', value)}
              min={1}
            />
            <NumberInput
              label="Max Players"
              value={formFields.maxPlayers || 5}
              onChange={(value) => updateFormField('maxPlayers', value)}
              min={1}
            />
          </>
        );

      default:
        return (
          <Textarea
            label="Configuration (JSON)"
            value={config}
            onChange={(e) => {
              setConfig(e.target.value);
              try {
                setFormFields(JSON.parse(e.target.value));
              } catch {}
            }}
            minRows={5}
          />
        );
    }
  };

  if (!node) return null;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={`Edit ${node.type} Node`}
      size="lg"
    >
      <Stack gap="md">
        <TextInput
          label="Label"
          placeholder="Node label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />

        <Tabs value={viewMode} onChange={(value) => setViewMode(value as 'form' | 'json')}>
          <Tabs.List>
            <Tabs.Tab value="form">Form View</Tabs.Tab>
            <Tabs.Tab value="json">JSON View</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="form" pt="md">
            <Stack gap="sm">
              {renderFormFields()}
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="json" pt="md">
            <JsonInput
              label="Configuration"
              placeholder="Node configuration (JSON)"
              value={config}
              onChange={(value) => {
                setConfig(value);
                try {
                  setFormFields(JSON.parse(value));
                } catch {}
              }}
              minRows={10}
              maxRows={20}
              formatOnBlur
              autosize
            />
          </Tabs.Panel>
        </Tabs>

        <Group justify="space-between">
          <Button color="red" variant="light" onClick={handleDelete}>
            Delete Node
          </Button>
          <Group>
            <Button variant="subtle" onClick={onClose}>
              Cancel
            </Button>
            <Button color="gold" onClick={handleSave}>
              Save Changes
            </Button>
          </Group>
        </Group>
      </Stack>
    </Modal>
  );
};
