import { Modal, Stack, TextInput, Button, Group, JsonInput, Textarea, NumberInput, Select, Switch, Tabs, ActionIcon, Divider, Loader, Text, SegmentedControl } from '@mantine/core';
import { useState, useEffect } from 'react';
import { IconTrash, IconPlus } from '@tabler/icons-react';
import type { Node } from '@xyflow/react';
import { apiClient } from '../../api/client';
import { ConditionBuilder, createEmptyGroup, deserializeCondition, serializeCondition, type ConditionExpression } from './ConditionBuilder';

interface NodePropertiesModalProps {
  opened: boolean;
  onClose: () => void;
  node: Node | null;
  onUpdate: (nodeId: string, data: Record<string, unknown>) => void;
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
  const [resources, setResources] = useState<{value: string, label: string}[]>([]);
  const [loadingResources, setLoadingResources] = useState(false);
  const [useAdvancedCondition, setUseAdvancedCondition] = useState(false);
  
  // Form fields for different node types
  // Using any to allow flexible property access - values are safely coerced at usage points
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [formFields, setFormFields] = useState<Record<string, any>>({});

  useEffect(() => {
    if (node) {
      setLabel(String(node.data.label || ''));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const nodeConfig = (node.data.config || {}) as Record<string, any>;
      setConfig(JSON.stringify(nodeConfig, null, 2));
      setFormFields(nodeConfig);
      // Initialize advanced condition mode from stored data
      setUseAdvancedCondition(
        nodeConfig.expression !== undefined || nodeConfig.advancedMode === true
      );
    }
  }, [node]);

  // Fetch resources when type changes for objectives
  useEffect(() => {
    if (node?.type === 'objective' && formFields.type) {
      const fetchResources = async () => {
        setLoadingResources(true);
        try {
          let resourceType: 'items' | 'mobs' | 'objects' | 'blocks' | null = null;
          
          switch (formFields.type) {
            case 'gather': resourceType = 'items'; break;
            case 'kill': resourceType = 'mobs'; break;
            case 'interact': resourceType = 'objects'; break;
            case 'interact_block': resourceType = 'blocks'; break;
          }
          
          if (resourceType) {
            const response = await apiClient.getResources(resourceType);
            if (response.data) {
              setResources(response.data.map((r: { id: string; name: string }) => ({ value: r.id, label: r.name })));
            }
          } else {
            setResources([]);
          }
        } catch (_err) {
          console.error('Failed to fetch resources', _err);
          setResources([]);
        } finally {
          setLoadingResources(false);
        }
      };
      
      fetchResources();
    }
  }, [node?.type, formFields.type]);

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
    } catch {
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

  const updateFormField = (key: string, value: unknown) => {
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
                { value: 'interact_block', label: 'Interact with Block' },
              ]}
            />
            {loadingResources ? (
              <Group>
                <Loader size="xs" />
                <TextInput 
                  label="Target" 
                  value={formFields.target || ''} 
                  disabled 
                  style={{ flex: 1 }}
                />
              </Group>
            ) : resources.length > 0 ? (
              <Select
                label="Target"
                placeholder="Select target"
                value={formFields.target || ''}
                onChange={(value) => updateFormField('target', value)}
                data={resources}
                searchable
                nothingFoundMessage="No options found"
              />
            ) : (
              <TextInput
                label="Target"
                placeholder="e.g., location_id, item_id"
                value={formFields.target || ''}
                onChange={(e) => updateFormField('target', e.target.value)}
              />
            )}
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
      case 'Dialog': {
        const choices = (formFields.options || formFields.choices || []) as Array<{ id: string; text: string; next?: string }>;
        return (
          <>
            <Select
              label="Speaker Type"
              value={formFields.speakerType || 'custom'}
              onChange={(value) => updateFormField('speakerType', value)}
              data={[
                { value: 'custom', label: 'Custom Entity ID' },
                { value: 'player', label: 'Player' },
                { value: 'npc', label: 'NPC' },
                { value: 'merchant', label: 'Merchant' },
                { value: 'guard', label: 'Guard' },
                { value: 'questgiver', label: 'Quest Giver' },
              ]}
            />
            <TextInput
              label={formFields.speakerType === 'custom' ? 'Speaker Entity ID' : 'Speaker Name'}
              placeholder="e.g., elder_marcus"
              value={formFields.speakerId || formFields.npc || ''}
              onChange={(e) => updateFormField('speakerId', e.target.value)}
            />
            <Textarea
              label="Dialog Text"
              placeholder="What the NPC says..."
              value={formFields.text || ''}
              onChange={(e) => updateFormField('text', e.target.value)}
              minRows={3}
              mt="xs"
            />
            
            <Divider label="Responses & Outputs" labelPosition="center" my="sm" />
            
            <Stack gap="xs">
              {choices.length === 0 && (
                <Text size="xs" c="dimmed" ta="center">No choices configured. Add one to create an output branch.</Text>
              )}
              {choices.map((choice, index) => (
                <Group key={index} align="center">
                  <TextInput
                    placeholder="Choice Label (e.g. 'I Accept')"
                    value={choice.text}
                    style={{ flex: 1 }}
                    onChange={(e) => {
                      const newChoices = [...choices];
                      newChoices[index] = { ...choice, text: e.target.value };
                      updateFormField('options', newChoices);
                    }}
                  />
                  <TextInput
                    placeholder="ID"
                    description="Output Port ID"
                    value={choice.id || choice.next || ''}
                    w={120}
                    onChange={(e) => {
                      const newChoices = [...choices];
                      newChoices[index] = { ...choice, id: e.target.value };
                      updateFormField('options', newChoices);
                    }}
                  />
                  <ActionIcon 
                    color="red" 
                    variant="subtle" 
                    onClick={() => {
                      const newChoices = choices.filter((_, i) => i !== index);
                      updateFormField('options', newChoices);
                    }}
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              ))}
              
              <Button 
                variant="light" 
                leftSection={<IconPlus size={16} />} 
                onClick={() => {
                  const newChoices = [...choices, { 
                    id: `opt_${Date.now()}`, 
                    text: 'New Option' 
                  }];
                  updateFormField('options', newChoices);
                }}
                fullWidth
              >
                Add Response Choice
              </Button>
            </Stack>
          </>
        );
      }

      case 'condition': {
        // Initialize condition expression from stored data or create empty
        const conditionExpression: ConditionExpression = 
          formFields.expression 
            ? deserializeCondition(formFields.expression as Record<string, unknown>)
            : createEmptyGroup();

        const handleConditionChange = (expression: ConditionExpression) => {
          const serialized = serializeCondition(expression);
          updateFormField('expression', serialized);
          updateFormField('advancedMode', true);
        };

        return (
          <>
            <SegmentedControl
              value={useAdvancedCondition ? 'advanced' : 'simple'}
              onChange={(value) => {
                const isAdvanced = value === 'advanced';
                setUseAdvancedCondition(isAdvanced);
                updateFormField('advancedMode', isAdvanced);
              }}
              data={[
                { value: 'simple', label: 'Simple' },
                { value: 'advanced', label: 'Advanced' },
              ]}
              fullWidth
              mb="md"
            />

            {useAdvancedCondition ? (
              <ConditionBuilder
                value={conditionExpression}
                onChange={handleConditionChange}
                maxDepth={3}
              />
            ) : (
              <>
                <Select
                  label="Condition Type"
                  value={formFields.type || ''}
                  onChange={(value) => updateFormField('type', value)}
                  data={[
                    { value: 'level', label: 'Player Level' },
                    { value: 'item', label: 'Has Item' },
                    { value: 'quest_completed', label: 'Quest Completed' },
                    { value: 'quest_failed', label: 'Quest Failed' },
                    { value: 'quest_active', label: 'Quest Active' },
                    { value: 'flag', label: 'World Flag' },
                    { value: 'reputation', label: 'Faction Reputation' },
                    { value: 'stat', label: 'Player Stat' },
                    { value: 'party_size', label: 'Party Size' },
                  ]}
                />
                <TextInput
                  label="Requirement ID"
                  placeholder="Quest ID / Item ID / Flag Name"
                  value={formFields.requirement || ''}
                  onChange={(e) => updateFormField('requirement', e.target.value)}
                />
                {(formFields.type === 'level' || formFields.type === 'reputation' || formFields.type === 'stat' || formFields.type === 'party_size') && (
                  <NumberInput
                    label="Required Value"
                    placeholder="Minimum value required"
                    value={formFields.value || 1}
                    onChange={(value) => updateFormField('value', value)}
                    min={0}
                  />
                )}
                {formFields.type === 'item' && (
                  <NumberInput
                    label="Required Count"
                    placeholder="Minimum items required"
                    value={formFields.count || 1}
                    onChange={(value) => updateFormField('count', value)}
                    min={1}
                  />
                )}
              </>
            )}
          </>
        );
      }

      case 'reward':
        return (
          <>
            <Select
              label="Reward Type"
              value={formFields.type || 'item'}
              onChange={(value) => updateFormField('type', value)}
              data={[
                { value: 'item', label: 'Item' },
                { value: 'currency', label: 'Currency' },
                { value: 'experience', label: 'Experience' },
                { value: 'command', label: 'Command' },
              ]}
            />
            {formFields.type === 'command' ? (
              <Textarea
                label="Command"
                placeholder="/give @p diamond 1"
                description="Server command to execute"
                value={formFields.command || ''}
                onChange={(e) => updateFormField('command', e.target.value)}
                minRows={2}
              />
            ) : (
              <>
                <TextInput
                  label={formFields.type === 'experience' ? 'Experience Points' : 'Item/Currency ID'}
                  placeholder={formFields.type === 'experience' ? '100' : 'e.g., gold_coins'}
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
            )}
          </>
        );

      case 'reputation':
        return (
          <>
            <Select
              label="Faction"
              placeholder="Select faction"
              value={formFields.faction || ''}
              onChange={(value) => updateFormField('faction', value)}
              data={[
                { value: 'gondor', label: 'Gondor' },
                { value: 'rohan', label: 'Rohan' },
                { value: 'mordor', label: 'Mordor' },
                { value: 'moria', label: 'Moria' },
                { value: 'hobbit', label: 'The Shire (Hobbits)' },
                { value: 'elves', label: 'Elves' },
                { value: 'dwarves', label: 'Dwarves' },
                { value: 'custom', label: 'Custom Faction' },
              ]}
            />
            
            {formFields.faction === 'custom' && (
              <TextInput
                label="Custom Faction Name"
                placeholder="Enter faction name"
                value={formFields.customFaction || ''}
                onChange={(e) => updateFormField('customFaction', e.target.value)}
              />
            )}

            <Select
              label="Operation"
              value={formFields.operation || 'GAIN'}
              onChange={(value) => updateFormField('operation', value)}
              data={[
                { value: 'GAIN', label: 'Gain Reputation' },
                { value: 'LOSE', label: 'Lose Reputation' },
                { value: 'SET', label: 'Set Reputation' },
              ]}
            />

            <NumberInput
              label="Amount"
              placeholder="Reputation points"
              value={formFields.amount || 0}
              onChange={(value) => updateFormField('amount', value)}
              min={0}
              max={10000}
              description={`${formFields.operation === 'GAIN' ? '+' : formFields.operation === 'LOSE' ? '-' : '='} ${formFields.amount || 0} reputation with ${formFields.faction || 'faction'}`}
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
            {formFields.frequency === 'REPEATABLE' && (
              <NumberInput
                label="Cooldown (seconds)"
                value={formFields.cooldown || 0}
                onChange={(value) => updateFormField('cooldown', value)}
                min={0}
              />
            )}
            <Switch
              label="Allow multiple active instances"
              checked={formFields.allowMultiple ?? false}
              onChange={(e) => updateFormField('allowMultiple', e.currentTarget.checked)}
              mt="sm"
            />
          </>
        );

      case 'stage':
        return (
          <>
            <TextInput
              label="Title"
              placeholder="Stage Title"
              value={formFields.title || node.data.label || ''}
              onChange={(e) => {
                setLabel(e.target.value);
                updateFormField('title', e.target.value);
              }}
            />
            <Textarea
              label="Description"
              placeholder="Description for the player..."
              value={formFields.description || ''}
              onChange={(e) => updateFormField('description', e.target.value)}
              minRows={3}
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

      case 'questSuccess':
        return (
          <>
            <Textarea
              label="Success Message"
              placeholder="Quest completed! Well done, adventurer."
              description="Message shown to player upon quest completion"
              value={formFields.message || ''}
              onChange={(e) => updateFormField('message', e.target.value)}
              minRows={2}
            />
          </>
        );

      case 'questFailure':
        return (
          <>
            <TextInput
              label="Failure Reason"
              placeholder="e.g., Time expired, Objective failed"
              value={formFields.reason || ''}
              onChange={(e) => updateFormField('reason', e.target.value)}
            />
            <Textarea
              label="Failure Message"
              placeholder="Quest failed. Better luck next time."
              description="Message shown to player upon quest failure"
              value={formFields.message || ''}
              onChange={(e) => updateFormField('message', e.target.value)}
              minRows={2}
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
              } catch {
                // Ignore parse errors during typing
              }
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
                } catch {
                  // Ignore parse errors during typing
                }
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
