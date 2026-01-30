/**
 * AnimationConfigPanel - NPC Animation Configuration Component
 * 
 * A visual editor for configuring NPC animation behaviors, including:
 * - Auto-discovery toggle for model animations
 * - Animation set selection
 * - Trigger-to-animation mapping
 * - Sound synchronization settings
 * 
 * @see SF-NPC-041: NPC Audio Integration
 * @see IMPL-PLAN-2026-Q1-NPC-QUEST-ANIMATION: Phase 7
 */
import { useState, useEffect, useCallback } from 'react';
import {
  Paper,
  Title,
  Text,
  Stack,
  Group,
  Switch,
  Select,
  Accordion,
  Badge,
  ActionIcon,
  Button,
  NumberInput,
  TextInput,
  Slider,
  Tooltip,
  ThemeIcon,
  Divider,
  Box,
  LoadingOverlay,
  Alert,
} from '@mantine/core';
import {
  IconPlayerPlay,
  IconVolume,
  IconPlus,
  IconTrash,
  IconRefresh,
  IconMusic,
  IconMovie,
  IconAlertCircle,
  IconCheck,
  IconSettings,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import type {
  AnimationTrigger,
  SynchronizedAnimationSound,
  AnimationSetInfo,
  AnimationInfo,
  NPCAnimationBehavior,
  TriggerGroup,
} from '../types/animation';
import {
  TRIGGER_GROUPS,
  createEmptyAnimationConfig,
  createDefaultAnimationBehavior,
} from '../types/animation';

interface AnimationConfigPanelProps {
  /** NPC ID for API calls */
  npcId: string;
  /** Model asset ID for animation discovery */
  modelId: string;
  /** Initial animation behavior configuration */
  initialConfig?: NPCAnimationBehavior;
  /** Callback when configuration changes */
  onChange: (config: NPCAnimationBehavior) => void;
  /** Whether panel is read-only */
  readOnly?: boolean;
}

/**
 * Panel for configuring NPC animation behaviors.
 */
export function AnimationConfigPanel({
  npcId,
  modelId,
  initialConfig,
  onChange,
  readOnly = false,
}: AnimationConfigPanelProps) {
  const [config, setConfig] = useState<NPCAnimationBehavior>(
    initialConfig ?? createDefaultAnimationBehavior()
  );
  const [animationSets, setAnimationSets] = useState<AnimationSetInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch available animations from the model
  const fetchAnimations = useCallback(async () => {
    if (!modelId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // In real implementation, this calls:
      // GET /api/npc/models/{modelId}/animations
      const response = await fetch(`/api/npc/models/${encodeURIComponent(modelId)}/animations`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch animations');
      }
      
      const data = await response.json();
      setAnimationSets(data.animationSets || []);
    } catch (err) {
      console.error('Failed to fetch animations:', err);
      setError('Could not load animations from model. Using manual configuration.');
      // Use empty set for manual configuration
      setAnimationSets([]);
    } finally {
      setLoading(false);
    }
  }, [modelId]);

  useEffect(() => {
    fetchAnimations();
  }, [fetchAnimations]);

  // Update parent when config changes
  useEffect(() => {
    onChange(config);
  }, [config, onChange]);

  // Get all animations from all sets
  const allAnimations: AnimationInfo[] = animationSets.flatMap(set => set.animations);

  // Toggle auto-discovery
  const handleAutoDiscoverToggle = (enabled: boolean) => {
    setConfig(prev => ({
      ...prev,
      autoDiscoverAnimations: enabled,
    }));
  };

  // Set preferred animation set
  const handleAnimationSetChange = (setId: string | null) => {
    setConfig(prev => ({
      ...prev,
      preferredAnimationSet: setId ?? undefined,
    }));
  };

  // Add a trigger configuration
  const handleAddTrigger = (trigger: AnimationTrigger) => {
    const newConfig = createEmptyAnimationConfig(trigger);
    setConfig(prev => ({
      ...prev,
      triggerMap: {
        ...prev.triggerMap,
        [trigger]: [...(prev.triggerMap[trigger] || []), newConfig],
      },
    }));
  };

  // Update a trigger configuration
  const handleUpdateTrigger = (
    trigger: AnimationTrigger,
    index: number,
    updates: Partial<SynchronizedAnimationSound>
  ) => {
    setConfig(prev => {
      const existing = prev.triggerMap[trigger] || [];
      const updated = [...existing];
      updated[index] = { ...updated[index], ...updates };
      return {
        ...prev,
        triggerMap: {
          ...prev.triggerMap,
          [trigger]: updated,
        },
      };
    });
  };

  // Remove a trigger configuration
  const handleRemoveTrigger = (trigger: AnimationTrigger, index: number) => {
    setConfig(prev => {
      const existing = prev.triggerMap[trigger] || [];
      const updated = existing.filter((_, i) => i !== index);
      const newTriggerMap = { ...prev.triggerMap };
      if (updated.length === 0) {
        delete newTriggerMap[trigger];
      } else {
        newTriggerMap[trigger] = updated;
      }
      return {
        ...prev,
        triggerMap: newTriggerMap,
      };
    });
  };

  // Test play a trigger
  const handleTestTrigger = async (trigger: AnimationTrigger) => {
    try {
      const response = await fetch(`/api/npc/${npcId}/trigger/${trigger}`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        throw new Error('Trigger test failed');
      }
      
      notifications.show({
        title: 'Trigger Executed',
        message: `Triggered ${trigger} animation on NPC`,
        color: 'green',
        icon: <IconCheck />,
      });
    } catch {
      notifications.show({
        title: 'Trigger Failed',
        message: 'Could not execute trigger. Is the NPC spawned?',
        color: 'red',
        icon: <IconAlertCircle />,
      });
    }
  };

  // Count configured triggers
  const configuredTriggerCount = Object.keys(config.triggerMap).length;

  return (
    <Paper p="md" withBorder>
      <LoadingOverlay visible={loading} />
      
      <Stack gap="md">
        {/* Header */}
        <Group justify="space-between">
          <Group gap="xs">
            <ThemeIcon variant="light" size="lg" color="violet">
              <IconMovie size={20} />
            </ThemeIcon>
            <div>
              <Title order={4}>Animation Configuration</Title>
              <Text size="xs" c="dimmed">
                Configure NPC animations and sounds
              </Text>
            </div>
          </Group>
          <Badge color="violet" variant="light">
            {configuredTriggerCount} triggers
          </Badge>
        </Group>

        {/* Error Alert */}
        {error && (
          <Alert color="yellow" icon={<IconAlertCircle />}>
            {error}
          </Alert>
        )}

        <Divider />

        {/* Auto-Discovery Settings */}
        <Paper p="sm" bg="gray.0" radius="sm">
          <Stack gap="sm">
            <Group justify="space-between">
              <div>
                <Text fw={500} size="sm">Auto-Discover Animations</Text>
                <Text size="xs" c="dimmed">
                  Automatically detect animations from model assets
                </Text>
              </div>
              <Switch
                checked={config.autoDiscoverAnimations}
                onChange={(e) => handleAutoDiscoverToggle(e.currentTarget.checked)}
                disabled={readOnly}
              />
            </Group>

            {config.autoDiscoverAnimations && animationSets.length > 0 && (
              <Select
                label="Preferred Animation Set"
                placeholder="Use default"
                data={animationSets.map(set => ({
                  value: set.animationSetId,
                  label: `${set.displayName} (${set.animations.length} animations)`,
                }))}
                value={config.preferredAnimationSet ?? null}
                onChange={handleAnimationSetChange}
                clearable
                disabled={readOnly}
              />
            )}
          </Stack>
        </Paper>

        <Divider label="Trigger Mappings" labelPosition="center" />

        {/* Trigger Categories Accordion */}
        <Accordion variant="separated" multiple>
          {TRIGGER_GROUPS.map((group) => (
            <TriggerCategorySection
              key={group.category}
              group={group}
              config={config}
              allAnimations={allAnimations}
              readOnly={readOnly}
              onAddTrigger={handleAddTrigger}
              onUpdateTrigger={handleUpdateTrigger}
              onRemoveTrigger={handleRemoveTrigger}
              onTestTrigger={handleTestTrigger}
            />
          ))}
        </Accordion>

        {/* Refresh Button */}
        <Group justify="flex-end">
          <Button
            variant="subtle"
            leftSection={<IconRefresh size={16} />}
            onClick={fetchAnimations}
            disabled={loading}
          >
            Refresh Animations
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}

/**
 * Accordion section for a trigger category.
 */
interface TriggerCategorySectionProps {
  group: TriggerGroup;
  config: NPCAnimationBehavior;
  allAnimations: AnimationInfo[];
  readOnly: boolean;
  onAddTrigger: (trigger: AnimationTrigger) => void;
  onUpdateTrigger: (trigger: AnimationTrigger, index: number, updates: Partial<SynchronizedAnimationSound>) => void;
  onRemoveTrigger: (trigger: AnimationTrigger, index: number) => void;
  onTestTrigger: (trigger: AnimationTrigger) => void;
}

function TriggerCategorySection({
  group,
  config,
  allAnimations,
  readOnly,
  onAddTrigger,
  onUpdateTrigger,
  onRemoveTrigger,
  onTestTrigger,
}: TriggerCategorySectionProps) {
  // Count how many triggers in this category are configured
  const configuredCount = group.triggers.filter(
    t => (config.triggerMap[t.trigger]?.length ?? 0) > 0
  ).length;

  return (
    <Accordion.Item value={group.category}>
      <Accordion.Control>
        <Group justify="space-between" wrap="nowrap" pr="sm">
          <Text fw={500}>{group.displayName}</Text>
          {configuredCount > 0 && (
            <Badge size="sm" variant="filled" color="violet">
              {configuredCount}
            </Badge>
          )}
        </Group>
      </Accordion.Control>
      <Accordion.Panel>
        <Stack gap="sm">
          {group.triggers.map((triggerInfo) => (
            <TriggerConfigCard
              key={triggerInfo.trigger}
              triggerInfo={triggerInfo}
              configs={config.triggerMap[triggerInfo.trigger] || []}
              allAnimations={allAnimations}
              readOnly={readOnly}
              onAdd={() => onAddTrigger(triggerInfo.trigger)}
              onUpdate={(index, updates) => onUpdateTrigger(triggerInfo.trigger, index, updates)}
              onRemove={(index) => onRemoveTrigger(triggerInfo.trigger, index)}
              onTest={() => onTestTrigger(triggerInfo.trigger)}
            />
          ))}
        </Stack>
      </Accordion.Panel>
    </Accordion.Item>
  );
}

/**
 * Card for configuring a single trigger.
 */
interface TriggerConfigCardProps {
  triggerInfo: TriggerGroup['triggers'][0];
  configs: SynchronizedAnimationSound[];
  allAnimations: AnimationInfo[];
  readOnly: boolean;
  onAdd: () => void;
  onUpdate: (index: number, updates: Partial<SynchronizedAnimationSound>) => void;
  onRemove: (index: number) => void;
  onTest: () => void;
}

function TriggerConfigCard({
  triggerInfo,
  configs,
  allAnimations,
  readOnly,
  onAdd,
  onUpdate,
  onRemove,
  onTest,
}: TriggerConfigCardProps) {
  const hasConfigs = configs.length > 0;

  // Animation options for select
  const animationOptions = allAnimations.map(anim => ({
    value: anim.animationId,
    label: anim.displayName || anim.animationId,
  }));

  return (
    <Paper p="sm" withBorder radius="sm">
      <Stack gap="xs">
        {/* Trigger Header */}
        <Group justify="space-between">
          <div>
            <Group gap="xs">
              <Text fw={500} size="sm">{triggerInfo.displayName}</Text>
              {hasConfigs && (
                <Badge size="xs" color="green" variant="light">
                  {configs.length}
                </Badge>
              )}
            </Group>
            <Text size="xs" c="dimmed">{triggerInfo.description}</Text>
          </div>
          <Group gap="xs">
            {hasConfigs && (
              <Tooltip label="Test Trigger">
                <ActionIcon
                  variant="subtle"
                  color="blue"
                  onClick={onTest}
                >
                  <IconPlayerPlay size={16} />
                </ActionIcon>
              </Tooltip>
            )}
            {!readOnly && (
              <Tooltip label="Add Animation">
                <ActionIcon
                  variant="light"
                  color="violet"
                  onClick={onAdd}
                >
                  <IconPlus size={16} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
        </Group>

        {/* Configured Animations */}
        {configs.map((animConfig, index) => (
          <Box key={index} pl="sm" style={{ borderLeft: '2px solid var(--mantine-color-violet-3)' }}>
            <Stack gap="xs">
              <Group justify="space-between" align="flex-start">
                <Group gap="xs" style={{ flex: 1 }}>
                  {/* Animation Select */}
                  <Select
                    size="xs"
                    placeholder="Select animation"
                    data={animationOptions}
                    value={animConfig.animationId}
                    onChange={(val) => onUpdate(index, { animationId: val })}
                    searchable
                    clearable
                    disabled={readOnly}
                    leftSection={<IconMovie size={14} />}
                    style={{ minWidth: 180 }}
                  />
                  
                  {/* Sound ID Input */}
                  <TextInput
                    size="xs"
                    placeholder="Sound event ID"
                    value={animConfig.soundEventId || ''}
                    onChange={(e) => onUpdate(index, { soundEventId: e.currentTarget.value || null })}
                    disabled={readOnly}
                    leftSection={<IconMusic size={14} />}
                    style={{ minWidth: 180 }}
                  />
                </Group>

                {/* Settings & Delete */}
                <Group gap="xs">
                  <Tooltip label="Advanced Settings">
                    <ActionIcon variant="subtle" color="gray">
                      <IconSettings size={14} />
                    </ActionIcon>
                  </Tooltip>
                  {!readOnly && (
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      onClick={() => onRemove(index)}
                    >
                      <IconTrash size={14} />
                    </ActionIcon>
                  )}
                </Group>
              </Group>

              {/* Advanced Settings (collapsed by default) */}
              <Group gap="md">
                <Group gap="xs" align="center">
                  <IconVolume size={14} />
                  <Slider
                    size="xs"
                    min={0}
                    max={2}
                    step={0.1}
                    value={animConfig.soundVolume}
                    onChange={(val) => onUpdate(index, { soundVolume: val })}
                    disabled={readOnly}
                    style={{ width: 80 }}
                    marks={[
                      { value: 0 },
                      { value: 1 },
                      { value: 2 },
                    ]}
                  />
                </Group>

                <NumberInput
                  size="xs"
                  label="Cooldown (ms)"
                  value={animConfig.cooldownMs}
                  onChange={(val) => onUpdate(index, { cooldownMs: typeof val === 'number' ? val : 0 })}
                  min={0}
                  step={100}
                  disabled={readOnly}
                  style={{ width: 100 }}
                />

                <Switch
                  size="xs"
                  label="Interruptible"
                  checked={animConfig.interruptible}
                  onChange={(e) => onUpdate(index, { interruptible: e.currentTarget.checked })}
                  disabled={readOnly}
                />
              </Group>
            </Stack>
          </Box>
        ))}

        {/* Empty State */}
        {!hasConfigs && (
          <Text size="xs" c="dimmed" ta="center" py="xs">
            No animations configured. Click + to add.
          </Text>
        )}
      </Stack>
    </Paper>
  );
}

export default AnimationConfigPanel;
