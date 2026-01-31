import React, { useState, useCallback, useMemo } from 'react';

/**
 * Condition Builder Component
 * 
 * Visual builder for creating complex quest/dialogue conditions.
 * Supports AND/OR grouping, nested conditions, and various condition types.
 * 
 * Features:
 * - Drag-and-drop condition grouping
 * - AND/OR/NOT logical operators
 * - Nested condition groups
 * - Condition type templates (quest, item, level, stat, etc.)
 * - Real-time condition preview
 * - JSON export for server configuration
 * 
 * Specification Reference:
 * - SF-CONDITION-001: Condition Framework
 * - IMPL-PLAN-2026-Q1-NPC-QUEST-ANIMATION: Phase 7
 * 
 * @author Argonath Systems Team
 * @version 1.0.0
 * @since 2026-01-31
 */

// ============================================================================
// Types
// ============================================================================

export type LogicalOperator = 'AND' | 'OR' | 'NOT';

export interface ConditionGroup {
  id: string;
  operator: LogicalOperator;
  conditions: (Condition | ConditionGroup)[];
  negated?: boolean;
}

export interface Condition {
  id: string;
  type: ConditionType;
  params: Record<string, unknown>;
  negated?: boolean;
}

export type ConditionType =
  | 'quest_complete'
  | 'quest_active'
  | 'quest_available'
  | 'has_item'
  | 'item_count'
  | 'player_level'
  | 'has_stat'
  | 'stat_value'
  | 'has_permission'
  | 'time_of_day'
  | 'weather'
  | 'in_region'
  | 'near_location'
  | 'has_title'
  | 'reputation_level'
  | 'guild_rank'
  | 'custom';

interface ConditionBuilderProps {
  condition: ConditionGroup;
  onChange: (condition: ConditionGroup) => void;
  readOnly?: boolean;
  availableQuests?: { id: string; name: string }[];
  availableItems?: { id: string; name: string }[];
  availableStats?: { id: string; name: string }[];
  availableRegions?: { id: string; name: string }[];
}

// ============================================================================
// Constants
// ============================================================================

const CONDITION_TEMPLATES: Record<ConditionType, {
  name: string;
  icon: string;
  params: { key: string; type: 'string' | 'number' | 'boolean' | 'select'; label: string; options?: string[] }[];
}> = {
  quest_complete: {
    name: 'Quest Complete',
    icon: '✅',
    params: [
      { key: 'questId', type: 'string', label: 'Quest ID' },
    ],
  },
  quest_active: {
    name: 'Quest Active',
    icon: '📋',
    params: [
      { key: 'questId', type: 'string', label: 'Quest ID' },
    ],
  },
  quest_available: {
    name: 'Quest Available',
    icon: '❓',
    params: [
      { key: 'questId', type: 'string', label: 'Quest ID' },
    ],
  },
  has_item: {
    name: 'Has Item',
    icon: '🎒',
    params: [
      { key: 'itemId', type: 'string', label: 'Item ID' },
    ],
  },
  item_count: {
    name: 'Item Count',
    icon: '📦',
    params: [
      { key: 'itemId', type: 'string', label: 'Item ID' },
      { key: 'count', type: 'number', label: 'Min Count' },
      { key: 'operator', type: 'select', label: 'Operator', options: ['>=', '<=', '==', '>', '<'] },
    ],
  },
  player_level: {
    name: 'Player Level',
    icon: '⬆️',
    params: [
      { key: 'level', type: 'number', label: 'Level' },
      { key: 'operator', type: 'select', label: 'Operator', options: ['>=', '<=', '==', '>', '<'] },
    ],
  },
  has_stat: {
    name: 'Has Stat',
    icon: '📊',
    params: [
      { key: 'statId', type: 'string', label: 'Stat ID' },
    ],
  },
  stat_value: {
    name: 'Stat Value',
    icon: '📈',
    params: [
      { key: 'statId', type: 'string', label: 'Stat ID' },
      { key: 'value', type: 'number', label: 'Value' },
      { key: 'operator', type: 'select', label: 'Operator', options: ['>=', '<=', '==', '>', '<'] },
    ],
  },
  has_permission: {
    name: 'Has Permission',
    icon: '🔑',
    params: [
      { key: 'permission', type: 'string', label: 'Permission' },
    ],
  },
  time_of_day: {
    name: 'Time of Day',
    icon: '🕐',
    params: [
      { key: 'startHour', type: 'number', label: 'Start Hour (0-23)' },
      { key: 'endHour', type: 'number', label: 'End Hour (0-23)' },
    ],
  },
  weather: {
    name: 'Weather',
    icon: '🌤️',
    params: [
      { key: 'weather', type: 'select', label: 'Weather', options: ['clear', 'rain', 'storm', 'snow', 'fog'] },
    ],
  },
  in_region: {
    name: 'In Region',
    icon: '🗺️',
    params: [
      { key: 'regionId', type: 'string', label: 'Region ID' },
    ],
  },
  near_location: {
    name: 'Near Location',
    icon: '📍',
    params: [
      { key: 'x', type: 'number', label: 'X' },
      { key: 'y', type: 'number', label: 'Y' },
      { key: 'z', type: 'number', label: 'Z' },
      { key: 'radius', type: 'number', label: 'Radius' },
    ],
  },
  has_title: {
    name: 'Has Title',
    icon: '👑',
    params: [
      { key: 'titleId', type: 'string', label: 'Title ID' },
    ],
  },
  reputation_level: {
    name: 'Reputation Level',
    icon: '⭐',
    params: [
      { key: 'factionId', type: 'string', label: 'Faction ID' },
      { key: 'level', type: 'number', label: 'Level' },
      { key: 'operator', type: 'select', label: 'Operator', options: ['>=', '<=', '==', '>', '<'] },
    ],
  },
  guild_rank: {
    name: 'Guild Rank',
    icon: '🏛️',
    params: [
      { key: 'minRank', type: 'number', label: 'Min Rank' },
    ],
  },
  custom: {
    name: 'Custom',
    icon: '⚙️',
    params: [
      { key: 'type', type: 'string', label: 'Custom Type' },
      { key: 'value', type: 'string', label: 'Value (JSON)' },
    ],
  },
};

const OPERATOR_COLORS = {
  AND: 'bg-blue-600',
  OR: 'bg-green-600',
  NOT: 'bg-red-600',
};

// ============================================================================
// Helper Functions
// ============================================================================

function generateId(): string {
  return `cond_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function isConditionGroup(item: Condition | ConditionGroup): item is ConditionGroup {
  return 'operator' in item && 'conditions' in item;
}

// ============================================================================
// Main Component
// ============================================================================

export const ConditionBuilder: React.FC<ConditionBuilderProps> = ({
  condition,
  onChange,
  readOnly = false,
  availableQuests = [],
  availableItems = [],
  availableStats = [],
  availableRegions = [],
}) => {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set([condition.id]));
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  // Toggle group expansion
  const toggleGroup = useCallback((groupId: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  }, []);

  // Add condition to group
  const addCondition = useCallback((groupId: string, type: ConditionType) => {
    const template = CONDITION_TEMPLATES[type];
    const newCondition: Condition = {
      id: generateId(),
      type,
      params: template.params.reduce((acc, p) => {
        acc[p.key] = p.type === 'number' ? 0 : '';
        return acc;
      }, {} as Record<string, unknown>),
    };

    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return { ...group, conditions: [...group.conditions, newCondition] };
      }
      return {
        ...group,
        conditions: group.conditions.map((c) =>
          isConditionGroup(c) ? updateGroup(c) : c
        ),
      };
    };

    onChange(updateGroup(condition));
  }, [condition, onChange]);

  // Add nested group
  const addGroup = useCallback((parentId: string, operator: LogicalOperator) => {
    const newGroup: ConditionGroup = {
      id: generateId(),
      operator,
      conditions: [],
    };

    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === parentId) {
        return { ...group, conditions: [...group.conditions, newGroup] };
      }
      return {
        ...group,
        conditions: group.conditions.map((c) =>
          isConditionGroup(c) ? updateGroup(c) : c
        ),
      };
    };

    onChange(updateGroup(condition));
    setExpandedGroups((prev) => new Set([...prev, newGroup.id]));
  }, [condition, onChange]);

  // Remove condition or group
  const removeItem = useCallback((itemId: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      return {
        ...group,
        conditions: group.conditions
          .filter((c) => c.id !== itemId)
          .map((c) => (isConditionGroup(c) ? updateGroup(c) : c)),
      };
    };

    onChange(updateGroup(condition));
  }, [condition, onChange]);

  // Update condition params
  const updateConditionParams = useCallback((conditionId: string, params: Record<string, unknown>) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      return {
        ...group,
        conditions: group.conditions.map((c) => {
          if (c.id === conditionId && !isConditionGroup(c)) {
            return { ...c, params };
          }
          if (isConditionGroup(c)) {
            return updateGroup(c);
          }
          return c;
        }),
      };
    };

    onChange(updateGroup(condition));
  }, [condition, onChange]);

  // Toggle negation
  const toggleNegation = useCallback((itemId: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === itemId) {
        return { ...group, negated: !group.negated };
      }
      return {
        ...group,
        conditions: group.conditions.map((c) => {
          if (c.id === itemId) {
            return { ...c, negated: !c.negated };
          }
          if (isConditionGroup(c)) {
            return updateGroup(c);
          }
          return c;
        }),
      };
    };

    onChange(updateGroup(condition));
  }, [condition, onChange]);

  // Change group operator
  const changeGroupOperator = useCallback((groupId: string, operator: LogicalOperator) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return { ...group, operator };
      }
      return {
        ...group,
        conditions: group.conditions.map((c) =>
          isConditionGroup(c) ? updateGroup(c) : c
        ),
      };
    };

    onChange(updateGroup(condition));
  }, [condition, onChange]);

  // JSON preview
  const jsonPreview = useMemo(() => {
    return JSON.stringify(condition, null, 2);
  }, [condition]);

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 bg-gray-800 border-b border-gray-700">
        <h3 className="font-semibold text-white">Condition Builder</h3>
        <div className="flex items-center space-x-2">
          {/* Add Condition Dropdown */}
          <ConditionTypeSelector
            onSelect={(type) => addCondition(condition.id, type)}
            disabled={readOnly}
          />
          {/* Add Group Buttons */}
          {['AND', 'OR'].map((op) => (
            <button
              key={op}
              onClick={() => addGroup(condition.id, op as LogicalOperator)}
              disabled={readOnly}
              className={`
                px-3 py-1 text-xs font-medium text-white rounded
                ${OPERATOR_COLORS[op as LogicalOperator]}
                disabled:opacity-50 disabled:cursor-not-allowed
                hover:opacity-80 transition-opacity
              `}
            >
              + {op} Group
            </button>
          ))}
        </div>
      </div>

      {/* Condition Tree */}
      <div className="flex-1 overflow-auto p-4">
        <ConditionGroupRenderer
          group={condition}
          isRoot
          expanded={expandedGroups.has(condition.id)}
          onToggle={() => toggleGroup(condition.id)}
          onAddCondition={addCondition}
          onAddGroup={addGroup}
          onRemove={removeItem}
          onUpdateParams={updateConditionParams}
          onToggleNegation={toggleNegation}
          onChangeOperator={changeGroupOperator}
          readOnly={readOnly}
          expandedGroups={expandedGroups}
          setExpandedGroups={setExpandedGroups}
        />
      </div>

      {/* JSON Preview */}
      <div className="border-t border-gray-700">
        <details className="group">
          <summary className="flex items-center justify-between p-3 bg-gray-800 cursor-pointer">
            <span className="text-sm text-gray-400">JSON Preview</span>
            <span className="text-gray-500 group-open:rotate-180 transition-transform">▼</span>
          </summary>
          <pre className="p-3 bg-gray-950 text-xs text-gray-300 overflow-auto max-h-48">
            {jsonPreview}
          </pre>
        </details>
      </div>
    </div>
  );
};

// ============================================================================
// Condition Group Renderer
// ============================================================================

interface ConditionGroupRendererProps {
  group: ConditionGroup;
  isRoot?: boolean;
  expanded: boolean;
  onToggle: () => void;
  onAddCondition: (groupId: string, type: ConditionType) => void;
  onAddGroup: (parentId: string, operator: LogicalOperator) => void;
  onRemove: (itemId: string) => void;
  onUpdateParams: (conditionId: string, params: Record<string, unknown>) => void;
  onToggleNegation: (itemId: string) => void;
  onChangeOperator: (groupId: string, operator: LogicalOperator) => void;
  readOnly: boolean;
  expandedGroups: Set<string>;
  setExpandedGroups: React.Dispatch<React.SetStateAction<Set<string>>>;
}

const ConditionGroupRenderer: React.FC<ConditionGroupRendererProps> = ({
  group,
  isRoot,
  expanded,
  onToggle,
  onAddCondition,
  onAddGroup,
  onRemove,
  onUpdateParams,
  onToggleNegation,
  onChangeOperator,
  readOnly,
  expandedGroups,
  setExpandedGroups,
}) => {
  return (
    <div
      className={`
        rounded-lg border-2 transition-all
        ${group.negated ? 'border-red-500 bg-red-500/10' : 'border-gray-700 bg-gray-800/50'}
        ${isRoot ? '' : 'ml-4'}
      `}
    >
      {/* Group Header */}
      <div className="flex items-center justify-between p-2 bg-gray-800 rounded-t-lg">
        <div className="flex items-center space-x-2">
          <button
            onClick={onToggle}
            className="text-gray-400 hover:text-white transition-colors"
          >
            {expanded ? '▼' : '▶'}
          </button>
          
          {/* Operator Selector */}
          <select
            value={group.operator}
            onChange={(e) => onChangeOperator(group.id, e.target.value as LogicalOperator)}
            disabled={readOnly}
            className={`
              px-2 py-1 text-xs font-bold text-white rounded
              ${OPERATOR_COLORS[group.operator]}
              disabled:opacity-50 border-none outline-none
            `}
          >
            <option value="AND">AND</option>
            <option value="OR">OR</option>
          </select>

          <span className="text-sm text-gray-400">
            ({group.conditions.length} condition{group.conditions.length !== 1 ? 's' : ''})
          </span>

          {group.negated && (
            <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded">NOT</span>
          )}
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => onToggleNegation(group.id)}
            disabled={readOnly}
            className="p-1 text-gray-400 hover:text-red-400 disabled:opacity-50"
            title="Toggle NOT"
          >
            ⊘
          </button>
          {!isRoot && (
            <button
              onClick={() => onRemove(group.id)}
              disabled={readOnly}
              className="p-1 text-gray-400 hover:text-red-400 disabled:opacity-50"
              title="Remove Group"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Group Content */}
      {expanded && (
        <div className="p-2 space-y-2">
          {group.conditions.length === 0 ? (
            <div className="text-center text-gray-500 text-sm py-4">
              No conditions. Add a condition or group.
            </div>
          ) : (
            group.conditions.map((item, index) => (
              <React.Fragment key={item.id}>
                {index > 0 && (
                  <div className="flex items-center px-2">
                    <div className="flex-1 border-t border-gray-700" />
                    <span className={`px-2 text-xs font-bold ${
                      group.operator === 'AND' ? 'text-blue-400' : 'text-green-400'
                    }`}>
                      {group.operator}
                    </span>
                    <div className="flex-1 border-t border-gray-700" />
                  </div>
                )}
                {isConditionGroup(item) ? (
                  <ConditionGroupRenderer
                    group={item}
                    expanded={expandedGroups.has(item.id)}
                    onToggle={() => {
                      setExpandedGroups((prev) => {
                        const next = new Set(prev);
                        if (next.has(item.id)) {
                          next.delete(item.id);
                        } else {
                          next.add(item.id);
                        }
                        return next;
                      });
                    }}
                    onAddCondition={onAddCondition}
                    onAddGroup={onAddGroup}
                    onRemove={onRemove}
                    onUpdateParams={onUpdateParams}
                    onToggleNegation={onToggleNegation}
                    onChangeOperator={onChangeOperator}
                    readOnly={readOnly}
                    expandedGroups={expandedGroups}
                    setExpandedGroups={setExpandedGroups}
                  />
                ) : (
                  <ConditionRenderer
                    condition={item}
                    onRemove={() => onRemove(item.id)}
                    onUpdateParams={(params) => onUpdateParams(item.id, params)}
                    onToggleNegation={() => onToggleNegation(item.id)}
                    readOnly={readOnly}
                  />
                )}
              </React.Fragment>
            ))
          )}

          {/* Add Buttons */}
          {!readOnly && (
            <div className="flex items-center space-x-2 pt-2 border-t border-gray-700">
              <ConditionTypeSelector
                onSelect={(type) => onAddCondition(group.id, type)}
                compact
              />
              <button
                onClick={() => onAddGroup(group.id, 'AND')}
                className="px-2 py-1 text-xs text-blue-400 hover:bg-blue-500/20 rounded"
              >
                + AND
              </button>
              <button
                onClick={() => onAddGroup(group.id, 'OR')}
                className="px-2 py-1 text-xs text-green-400 hover:bg-green-500/20 rounded"
              >
                + OR
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Condition Renderer
// ============================================================================

interface ConditionRendererProps {
  condition: Condition;
  onRemove: () => void;
  onUpdateParams: (params: Record<string, unknown>) => void;
  onToggleNegation: () => void;
  readOnly: boolean;
}

const ConditionRenderer: React.FC<ConditionRendererProps> = ({
  condition,
  onRemove,
  onUpdateParams,
  onToggleNegation,
  readOnly,
}) => {
  const template = CONDITION_TEMPLATES[condition.type];

  return (
    <div
      className={`
        flex items-start p-3 rounded-lg bg-gray-700/50 border
        ${condition.negated ? 'border-red-500' : 'border-gray-600'}
      `}
    >
      {/* Icon and Type */}
      <div className="flex items-center space-x-2 min-w-[120px]">
        <span className="text-lg">{template?.icon || '❓'}</span>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-white">
            {template?.name || condition.type}
          </span>
          {condition.negated && (
            <span className="text-xs text-red-400">NOT</span>
          )}
        </div>
      </div>

      {/* Parameters */}
      <div className="flex-1 grid grid-cols-2 gap-2 ml-4">
        {template?.params.map((param) => (
          <div key={param.key} className="flex flex-col">
            <label className="text-xs text-gray-400 mb-1">{param.label}</label>
            {param.type === 'select' ? (
              <select
                value={String(condition.params[param.key] || '')}
                onChange={(e) =>
                  onUpdateParams({ ...condition.params, [param.key]: e.target.value })
                }
                disabled={readOnly}
                className="px-2 py-1 text-sm bg-gray-600 text-white rounded border border-gray-500 outline-none disabled:opacity-50"
              >
                <option value="">Select...</option>
                {param.options?.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : (
              <input
                type={param.type === 'number' ? 'number' : 'text'}
                value={String(condition.params[param.key] || '')}
                onChange={(e) =>
                  onUpdateParams({
                    ...condition.params,
                    [param.key]: param.type === 'number' ? Number(e.target.value) : e.target.value,
                  })
                }
                disabled={readOnly}
                className="px-2 py-1 text-sm bg-gray-600 text-white rounded border border-gray-500 outline-none disabled:opacity-50"
              />
            )}
          </div>
        ))}
      </div>

      {/* Actions */}
      {!readOnly && (
        <div className="flex items-center space-x-1 ml-2">
          <button
            onClick={onToggleNegation}
            className="p-1 text-gray-400 hover:text-red-400"
            title="Toggle NOT"
          >
            ⊘
          </button>
          <button
            onClick={onRemove}
            className="p-1 text-gray-400 hover:text-red-400"
            title="Remove"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Condition Type Selector
// ============================================================================

interface ConditionTypeSelectorProps {
  onSelect: (type: ConditionType) => void;
  disabled?: boolean;
  compact?: boolean;
}

const ConditionTypeSelector: React.FC<ConditionTypeSelectorProps> = ({
  onSelect,
  disabled,
  compact,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const categories = useMemo(() => {
    return {
      Quest: ['quest_complete', 'quest_active', 'quest_available'],
      Inventory: ['has_item', 'item_count'],
      Player: ['player_level', 'has_stat', 'stat_value', 'has_permission', 'has_title'],
      World: ['time_of_day', 'weather', 'in_region', 'near_location'],
      Social: ['reputation_level', 'guild_rank'],
      Other: ['custom'],
    };
  }, []);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          px-3 py-1 text-sm rounded border border-gray-600
          bg-gray-700 text-white hover:bg-gray-600
          disabled:opacity-50 disabled:cursor-not-allowed
          ${compact ? 'text-xs' : ''}
        `}
      >
        + Condition
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute left-0 top-full mt-1 z-50 bg-gray-800 border border-gray-700 rounded-lg shadow-xl w-64 max-h-80 overflow-auto">
            {Object.entries(categories).map(([category, types]) => (
              <div key={category}>
                <div className="px-3 py-1 text-xs font-semibold text-gray-500 bg-gray-900">
                  {category}
                </div>
                {types.map((type) => {
                  const template = CONDITION_TEMPLATES[type as ConditionType];
                  return (
                    <button
                      key={type}
                      onClick={() => {
                        onSelect(type as ConditionType);
                        setIsOpen(false);
                      }}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-white hover:bg-gray-700 text-left"
                    >
                      <span>{template?.icon}</span>
                      <span>{template?.name}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ConditionBuilder;
