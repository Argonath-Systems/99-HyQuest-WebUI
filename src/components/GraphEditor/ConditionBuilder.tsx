import { useState, useCallback } from 'react';
import {
  Stack,
  Group,
  Button,
  Select,
  TextInput,
  NumberInput,
  ActionIcon,
  Paper,
  Text,
  Divider,
  SegmentedControl,
  Collapse,
  Badge,
} from '@mantine/core';
import {
  IconPlus,
  IconTrash,
  IconBrackets,
  IconChevronDown,
  IconChevronRight,
} from '@tabler/icons-react';

// ============================================================================
// Types
// ============================================================================

/**
 * Logical operator for combining conditions.
 */
export type ConditionOperator = 'AND' | 'OR';

/**
 * Comparison operator for condition values.
 */
export type ComparisonOperator = '==' | '!=' | '>' | '<' | '>=' | '<=';

/**
 * Available condition types.
 */
export type ConditionType =
  | 'level'
  | 'item'
  | 'quest_completed'
  | 'quest_active'
  | 'quest_failed'
  | 'flag'
  | 'reputation'
  | 'stat'
  | 'time'
  | 'location'
  | 'party_size';

/**
 * A single condition rule.
 */
export interface ConditionRule {
  id: string;
  type: ConditionType;
  target: string;
  comparison: ComparisonOperator;
  value: string | number;
  negate?: boolean;
}

/**
 * A group of conditions with a logical operator.
 */
export interface ConditionGroup {
  id: string;
  operator: ConditionOperator;
  conditions: (ConditionRule | ConditionGroup)[];
}

/**
 * The full condition expression (top-level group).
 */
export type ConditionExpression = ConditionGroup;

/**
 * Props for the ConditionBuilder component.
 */
export interface ConditionBuilderProps {
  /** Current condition expression */
  value: ConditionExpression;
  /** Callback when condition changes */
  onChange: (value: ConditionExpression) => void;
  /** Maximum nesting depth (default: 3) */
  maxDepth?: number;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Generates a unique ID for conditions and groups.
 */
export const generateConditionId = (): string =>
  `cond_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

/**
 * Creates a new empty condition rule.
 */
export const createEmptyRule = (): ConditionRule => ({
  id: generateConditionId(),
  type: 'level',
  target: '',
  comparison: '>=',
  value: 1,
});

/**
 * Creates a new empty condition group.
 */
export const createEmptyGroup = (): ConditionGroup => ({
  id: generateConditionId(),
  operator: 'AND',
  conditions: [createEmptyRule()],
});

/**
 * Checks if a condition is a group.
 */
export const isConditionGroup = (
  condition: ConditionRule | ConditionGroup
): condition is ConditionGroup => {
  return 'operator' in condition && 'conditions' in condition;
};

/**
 * Condition type configuration for the builder.
 */
const CONDITION_TYPES: {
  value: ConditionType;
  label: string;
  description: string;
  hasTarget: boolean;
  targetLabel: string;
  valueLabel: string;
  defaultComparison: ComparisonOperator;
}[] = [
  {
    value: 'level',
    label: 'Player Level',
    description: 'Check player level',
    hasTarget: false,
    targetLabel: '',
    valueLabel: 'Level',
    defaultComparison: '>=',
  },
  {
    value: 'item',
    label: 'Has Item',
    description: 'Check if player has item',
    hasTarget: true,
    targetLabel: 'Item ID',
    valueLabel: 'Count',
    defaultComparison: '>=',
  },
  {
    value: 'quest_completed',
    label: 'Quest Completed',
    description: 'Check if quest is completed',
    hasTarget: true,
    targetLabel: 'Quest ID',
    valueLabel: '',
    defaultComparison: '==',
  },
  {
    value: 'quest_active',
    label: 'Quest Active',
    description: 'Check if quest is active',
    hasTarget: true,
    targetLabel: 'Quest ID',
    valueLabel: '',
    defaultComparison: '==',
  },
  {
    value: 'quest_failed',
    label: 'Quest Failed',
    description: 'Check if quest is failed',
    hasTarget: true,
    targetLabel: 'Quest ID',
    valueLabel: '',
    defaultComparison: '==',
  },
  {
    value: 'flag',
    label: 'World Flag',
    description: 'Check world/player flag',
    hasTarget: true,
    targetLabel: 'Flag Name',
    valueLabel: 'Value',
    defaultComparison: '==',
  },
  {
    value: 'reputation',
    label: 'Reputation',
    description: 'Check faction reputation',
    hasTarget: true,
    targetLabel: 'Faction ID',
    valueLabel: 'Reputation',
    defaultComparison: '>=',
  },
  {
    value: 'stat',
    label: 'Player Stat',
    description: 'Check player statistic',
    hasTarget: true,
    targetLabel: 'Stat Name',
    valueLabel: 'Value',
    defaultComparison: '>=',
  },
  {
    value: 'time',
    label: 'Time of Day',
    description: 'Check in-game time',
    hasTarget: true,
    targetLabel: 'Time Range',
    valueLabel: '',
    defaultComparison: '==',
  },
  {
    value: 'location',
    label: 'In Location',
    description: 'Check player location',
    hasTarget: true,
    targetLabel: 'Location ID',
    valueLabel: 'Radius',
    defaultComparison: '<=',
  },
  {
    value: 'party_size',
    label: 'Party Size',
    description: 'Check party member count',
    hasTarget: false,
    targetLabel: '',
    valueLabel: 'Players',
    defaultComparison: '>=',
  },
];

/**
 * Comparison operators for display.
 */
const COMPARISON_OPERATORS: { value: ComparisonOperator; label: string }[] = [
  { value: '==', label: '=' },
  { value: '!=', label: '≠' },
  { value: '>', label: '>' },
  { value: '<', label: '<' },
  { value: '>=', label: '≥' },
  { value: '<=', label: '≤' },
];

// ============================================================================
// Sub-Components
// ============================================================================

interface ConditionRuleEditorProps {
  rule: ConditionRule;
  onChange: (rule: ConditionRule) => void;
  onDelete: () => void;
}

/**
 * Editor for a single condition rule.
 */
function ConditionRuleEditor({
  rule,
  onChange,
  onDelete,
}: ConditionRuleEditorProps) {
  const typeConfig = CONDITION_TYPES.find((t) => t.value === rule.type);

  const updateField = <K extends keyof ConditionRule>(
    field: K,
    value: ConditionRule[K]
  ) => {
    onChange({ ...rule, [field]: value });
  };

  return (
    <Paper p="xs" withBorder>
      <Group align="flex-end" gap="xs">
        <Select
          label="Type"
          value={rule.type}
          onChange={(value) => {
            if (value) {
              const newTypeConfig = CONDITION_TYPES.find(
                (t) => t.value === value
              );
              updateField('type', value as ConditionType);
              if (newTypeConfig) {
                updateField('comparison', newTypeConfig.defaultComparison);
              }
            }
          }}
          data={CONDITION_TYPES.map((t) => ({
            value: t.value,
            label: t.label,
          }))}
          size="xs"
          style={{ flex: 1 }}
        />

        {typeConfig?.hasTarget && (
          <TextInput
            label={typeConfig.targetLabel}
            placeholder={typeConfig.targetLabel}
            value={rule.target}
            onChange={(e) => updateField('target', e.target.value)}
            size="xs"
            style={{ flex: 1 }}
          />
        )}

        <Select
          label="Op"
          value={rule.comparison}
          onChange={(value) =>
            value && updateField('comparison', value as ComparisonOperator)
          }
          data={COMPARISON_OPERATORS}
          size="xs"
          w={60}
        />

        {typeConfig?.valueLabel && (
          <NumberInput
            label={typeConfig.valueLabel}
            value={typeof rule.value === 'number' ? rule.value : 0}
            onChange={(value) => updateField('value', value || 0)}
            size="xs"
            w={80}
            min={0}
          />
        )}

        <ActionIcon color="red" variant="subtle" onClick={onDelete}>
          <IconTrash size={16} />
        </ActionIcon>
      </Group>
    </Paper>
  );
}

interface ConditionGroupEditorProps {
  group: ConditionGroup;
  onChange: (group: ConditionGroup) => void;
  onDelete?: () => void;
  depth: number;
  maxDepth: number;
}

/**
 * Editor for a condition group (can contain rules and nested groups).
 */
function ConditionGroupEditor({
  group,
  onChange,
  onDelete,
  depth,
  maxDepth,
}: ConditionGroupEditorProps) {
  const [expanded, setExpanded] = useState(true);

  const updateOperator = (operator: ConditionOperator) => {
    onChange({ ...group, operator });
  };

  const addRule = () => {
    onChange({
      ...group,
      conditions: [...group.conditions, createEmptyRule()],
    });
  };

  const addGroup = () => {
    if (depth >= maxDepth) return;
    onChange({
      ...group,
      conditions: [...group.conditions, createEmptyGroup()],
    });
  };

  const updateCondition = (
    index: number,
    condition: ConditionRule | ConditionGroup
  ) => {
    const newConditions = [...group.conditions];
    newConditions[index] = condition;
    onChange({ ...group, conditions: newConditions });
  };

  const deleteCondition = (index: number) => {
    onChange({
      ...group,
      conditions: group.conditions.filter((_, i) => i !== index),
    });
  };

  const borderColor =
    depth === 0
      ? 'var(--mantine-color-gold-6)'
      : depth === 1
        ? 'var(--mantine-color-blue-6)'
        : 'var(--mantine-color-green-6)';

  return (
    <Paper
      p="sm"
      withBorder
      style={{
        borderColor,
        borderWidth: 2,
      }}
    >
      {/* Group Header */}
      <Group justify="space-between" mb="xs">
        <Group gap="xs">
          <ActionIcon
            variant="subtle"
            onClick={() => setExpanded(!expanded)}
            size="sm"
          >
            {expanded ? (
              <IconChevronDown size={16} />
            ) : (
              <IconChevronRight size={16} />
            )}
          </ActionIcon>
          <Badge color={group.operator === 'AND' ? 'blue' : 'orange'} size="sm">
            {group.operator === 'AND' ? 'ALL must match' : 'ANY must match'}
          </Badge>
          <SegmentedControl
            value={group.operator}
            onChange={(value) => updateOperator(value as ConditionOperator)}
            data={[
              { value: 'AND', label: 'AND' },
              { value: 'OR', label: 'OR' },
            ]}
            size="xs"
          />
          <Text size="xs" c="dimmed">
            ({group.conditions.length} condition
            {group.conditions.length !== 1 ? 's' : ''})
          </Text>
        </Group>
        {onDelete && (
          <ActionIcon color="red" variant="subtle" onClick={onDelete}>
            <IconTrash size={16} />
          </ActionIcon>
        )}
      </Group>

      <Collapse in={expanded}>
        <Stack gap="xs">
          {group.conditions.map((condition, index) => (
            <div key={isConditionGroup(condition) ? condition.id : condition.id}>
              {isConditionGroup(condition) ? (
                <ConditionGroupEditor
                  group={condition}
                  onChange={(updated) => updateCondition(index, updated)}
                  onDelete={() => deleteCondition(index)}
                  depth={depth + 1}
                  maxDepth={maxDepth}
                />
              ) : (
                <ConditionRuleEditor
                  rule={condition}
                  onChange={(updated) => updateCondition(index, updated)}
                  onDelete={() => deleteCondition(index)}
                />
              )}
            </div>
          ))}

          {group.conditions.length === 0 && (
            <Text size="xs" c="dimmed" ta="center" py="md">
              No conditions. Add a rule or group below.
            </Text>
          )}

          <Divider my="xs" />

          <Group gap="xs">
            <Button
              leftSection={<IconPlus size={14} />}
              variant="light"
              size="xs"
              onClick={addRule}
            >
              Add Rule
            </Button>
            {depth < maxDepth && (
              <Button
                leftSection={<IconBrackets size={14} />}
                variant="light"
                color="grape"
                size="xs"
                onClick={addGroup}
              >
                Add Group
              </Button>
            )}
          </Group>
        </Stack>
      </Collapse>
    </Paper>
  );
}

// ============================================================================
// Main Component
// ============================================================================

/**
 * Advanced condition builder component.
 * 
 * Allows users to create complex condition expressions with:
 * - Multiple condition types (level, item, quest status, etc.)
 * - Logical operators (AND/OR)
 * - Nested condition groups
 * - Comparison operators (==, !=, >, <, >=, <=)
 * 
 * @example
 * ```tsx
 * const [conditions, setConditions] = useState<ConditionExpression>(createEmptyGroup());
 * 
 * <ConditionBuilder
 *   value={conditions}
 *   onChange={setConditions}
 *   maxDepth={3}
 * />
 * ```
 */
export function ConditionBuilder({
  value,
  onChange,
  maxDepth = 3,
}: ConditionBuilderProps) {
  const handleChange = useCallback(
    (group: ConditionGroup) => {
      onChange(group);
    },
    [onChange]
  );

  return (
    <Stack gap="md">
      <Text size="sm" fw={500}>
        Condition Expression
      </Text>
      <Text size="xs" c="dimmed">
        Build complex conditions using rules and groups. Groups can be nested up
        to {maxDepth} levels deep.
      </Text>
      <ConditionGroupEditor
        group={value}
        onChange={handleChange}
        depth={0}
        maxDepth={maxDepth}
      />
    </Stack>
  );
}

// ============================================================================
// Serialization Helpers
// ============================================================================

/**
 * Serializes a condition expression to a simple object for storage.
 */
export function serializeCondition(
  expression: ConditionExpression
): Record<string, unknown> {
  return {
    type: 'expression',
    operator: expression.operator,
    conditions: expression.conditions.map((cond) => {
      if (isConditionGroup(cond)) {
        return serializeCondition(cond);
      }
      return {
        type: cond.type,
        target: cond.target,
        comparison: cond.comparison,
        value: cond.value,
        negate: cond.negate,
      };
    }),
  };
}

/**
 * Deserializes a condition expression from storage.
 */
export function deserializeCondition(
  data: Record<string, unknown>
): ConditionExpression {
  if (data.type === 'expression' && Array.isArray(data.conditions)) {
    return {
      id: generateConditionId(),
      operator: (data.operator as ConditionOperator) || 'AND',
      conditions: data.conditions.map((cond: Record<string, unknown>) => {
        if (cond.type === 'expression') {
          return deserializeCondition(cond);
        }
        return {
          id: generateConditionId(),
          type: (cond.type as ConditionType) || 'level',
          target: String(cond.target || ''),
          comparison: (cond.comparison as ComparisonOperator) || '==',
          value: cond.value as string | number,
          negate: Boolean(cond.negate),
        };
      }),
    };
  }

  // Fallback for legacy simple conditions
  return createEmptyGroup();
}

/**
 * Converts a condition expression to a human-readable string.
 */
export function conditionToReadableString(
  expression: ConditionExpression,
  indent = 0
): string {
  const prefix = '  '.repeat(indent);
  const operatorWord = expression.operator === 'AND' ? 'ALL of' : 'ANY of';

  const parts = expression.conditions.map((cond) => {
    if (isConditionGroup(cond)) {
      return conditionToReadableString(cond, indent + 1);
    }

    const typeConfig = CONDITION_TYPES.find((t) => t.value === cond.type);
    const compOp = COMPARISON_OPERATORS.find(
      (c) => c.value === cond.comparison
    );
    const targetPart = cond.target ? ` "${cond.target}"` : '';
    const valuePart = cond.value !== undefined ? ` ${compOp?.label} ${cond.value}` : '';

    return `${prefix}  - ${typeConfig?.label || cond.type}${targetPart}${valuePart}`;
  });

  return `${prefix}${operatorWord}:\n${parts.join('\n')}`;
}
