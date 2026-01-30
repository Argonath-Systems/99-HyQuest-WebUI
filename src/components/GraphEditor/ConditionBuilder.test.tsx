/**
 * Component Tests for ConditionBuilder
 * 
 * Tests the advanced condition builder component which allows:
 * - Creating complex condition expressions
 * - Nested condition groups with AND/OR operators
 * - Multiple condition types
 * - Serialization/deserialization
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import {
  ConditionBuilder,
  createEmptyGroup,
  createEmptyRule,
  generateConditionId,
  isConditionGroup,
  serializeCondition,
  deserializeCondition,
  conditionToReadableString,
  type ConditionExpression,
  type ConditionGroup,
  type ConditionRule,
} from './ConditionBuilder';

// Wrapper component for Mantine context
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

describe('ConditionBuilder Utility Functions', () => {
  describe('generateConditionId', () => {
    it('generates unique IDs', () => {
      const id1 = generateConditionId();
      const id2 = generateConditionId();
      expect(id1).not.toBe(id2);
    });

    it('generates IDs with cond_ prefix', () => {
      const id = generateConditionId();
      expect(id).toMatch(/^cond_/);
    });
  });

  describe('createEmptyRule', () => {
    it('creates a rule with default values', () => {
      const rule = createEmptyRule();
      expect(rule.type).toBe('level');
      expect(rule.target).toBe('');
      expect(rule.comparison).toBe('>=');
      expect(rule.value).toBe(1);
      expect(rule.id).toBeDefined();
    });
  });

  describe('createEmptyGroup', () => {
    it('creates a group with AND operator', () => {
      const group = createEmptyGroup();
      expect(group.operator).toBe('AND');
      expect(group.conditions).toHaveLength(1);
      expect(group.id).toBeDefined();
    });

    it('contains one empty rule by default', () => {
      const group = createEmptyGroup();
      expect(group.conditions).toHaveLength(1);
      expect(isConditionGroup(group.conditions[0])).toBe(false);
    });
  });

  describe('isConditionGroup', () => {
    it('returns true for condition groups', () => {
      const group: ConditionGroup = {
        id: 'test',
        operator: 'AND',
        conditions: [],
      };
      expect(isConditionGroup(group)).toBe(true);
    });

    it('returns false for condition rules', () => {
      const rule: ConditionRule = {
        id: 'test',
        type: 'level',
        target: '',
        comparison: '>=',
        value: 1,
      };
      expect(isConditionGroup(rule)).toBe(false);
    });
  });
});

describe('Condition Serialization', () => {
  describe('serializeCondition', () => {
    it('serializes a simple condition group', () => {
      const expression: ConditionExpression = {
        id: 'root',
        operator: 'AND',
        conditions: [
          {
            id: 'rule1',
            type: 'level',
            target: '',
            comparison: '>=',
            value: 10,
          },
        ],
      };

      const serialized = serializeCondition(expression);
      expect(serialized.type).toBe('expression');
      expect(serialized.operator).toBe('AND');
      expect(serialized.conditions).toHaveLength(1);
    });

    it('serializes nested condition groups', () => {
      const expression: ConditionExpression = {
        id: 'root',
        operator: 'OR',
        conditions: [
          {
            id: 'nested',
            operator: 'AND',
            conditions: [
              {
                id: 'rule1',
                type: 'item',
                target: 'gold_coin',
                comparison: '>=',
                value: 100,
              },
            ],
          },
        ],
      };

      const serialized = serializeCondition(expression);
      expect(serialized.operator).toBe('OR');
      expect((serialized.conditions as Array<{ type: string }>)[0].type).toBe('expression');
    });
  });

  describe('deserializeCondition', () => {
    it('deserializes a simple condition', () => {
      const data = {
        type: 'expression',
        operator: 'AND',
        conditions: [
          {
            type: 'level',
            target: '',
            comparison: '>=',
            value: 5,
          },
        ],
      };

      const deserialized = deserializeCondition(data);
      expect(deserialized.operator).toBe('AND');
      expect(deserialized.conditions).toHaveLength(1);
      expect((deserialized.conditions[0] as ConditionRule).type).toBe('level');
    });

    it('handles legacy/invalid data gracefully', () => {
      const invalidData = { foo: 'bar' };
      const deserialized = deserializeCondition(invalidData);
      expect(deserialized.operator).toBe('AND');
      expect(deserialized.conditions).toHaveLength(1);
    });

    it('round-trips correctly', () => {
      const original: ConditionExpression = {
        id: 'root',
        operator: 'OR',
        conditions: [
          {
            id: 'rule1',
            type: 'quest_completed',
            target: 'tutorial_quest',
            comparison: '==',
            value: 1,
          },
          {
            id: 'rule2',
            type: 'level',
            target: '',
            comparison: '>=',
            value: 10,
          },
        ],
      };

      const serialized = serializeCondition(original);
      const deserialized = deserializeCondition(serialized as Record<string, unknown>);

      expect(deserialized.operator).toBe(original.operator);
      expect(deserialized.conditions).toHaveLength(original.conditions.length);
    });
  });

  describe('conditionToReadableString', () => {
    it('generates readable string for AND conditions', () => {
      const expression: ConditionExpression = {
        id: 'root',
        operator: 'AND',
        conditions: [
          {
            id: 'rule1',
            type: 'level',
            target: '',
            comparison: '>=',
            value: 10,
          },
        ],
      };

      const readable = conditionToReadableString(expression);
      expect(readable).toContain('ALL of');
      expect(readable).toContain('Player Level');
    });

    it('generates readable string for OR conditions', () => {
      const expression: ConditionExpression = {
        id: 'root',
        operator: 'OR',
        conditions: [
          {
            id: 'rule1',
            type: 'item',
            target: 'gold',
            comparison: '>=',
            value: 100,
          },
        ],
      };

      const readable = conditionToReadableString(expression);
      expect(readable).toContain('ANY of');
      expect(readable).toContain('Has Item');
      expect(readable).toContain('gold');
    });
  });
});

describe('ConditionBuilder Component', () => {
  const defaultExpression = createEmptyGroup();

  it('renders without crashing', () => {
    render(
      <TestWrapper>
        <ConditionBuilder value={defaultExpression} onChange={vi.fn()} />
      </TestWrapper>
    );

    expect(screen.getByText('Condition Expression')).toBeInTheDocument();
  });

  it('displays the operator selector', () => {
    render(
      <TestWrapper>
        <ConditionBuilder value={defaultExpression} onChange={vi.fn()} />
      </TestWrapper>
    );

    expect(screen.getByText('AND')).toBeInTheDocument();
    expect(screen.getByText('OR')).toBeInTheDocument();
  });

  it('shows Add Rule button', () => {
    render(
      <TestWrapper>
        <ConditionBuilder value={defaultExpression} onChange={vi.fn()} />
      </TestWrapper>
    );

    expect(screen.getByRole('button', { name: /add rule/i })).toBeInTheDocument();
  });

  it('shows Add Group button when depth allows', () => {
    render(
      <TestWrapper>
        <ConditionBuilder value={defaultExpression} onChange={vi.fn()} maxDepth={3} />
      </TestWrapper>
    );

    expect(screen.getByRole('button', { name: /add group/i })).toBeInTheDocument();
  });

  it('calls onChange when operator is toggled', () => {
    const onChange = vi.fn();
    render(
      <TestWrapper>
        <ConditionBuilder value={defaultExpression} onChange={onChange} />
      </TestWrapper>
    );

    // Click OR to switch operator
    fireEvent.click(screen.getByText('OR'));
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when Add Rule is clicked', () => {
    const onChange = vi.fn();
    render(
      <TestWrapper>
        <ConditionBuilder value={defaultExpression} onChange={onChange} />
      </TestWrapper>
    );

    fireEvent.click(screen.getByRole('button', { name: /add rule/i }));
    expect(onChange).toHaveBeenCalled();
  });

  it('displays condition type selector in rules', () => {
    render(
      <TestWrapper>
        <ConditionBuilder value={defaultExpression} onChange={vi.fn()} />
      </TestWrapper>
    );

    // Should show the Type selector
    expect(screen.getByText('Type')).toBeInTheDocument();
  });

  it('supports multiple nesting levels', () => {
    const nestedExpression: ConditionExpression = {
      id: 'root',
      operator: 'AND',
      conditions: [
        {
          id: 'nested1',
          operator: 'OR',
          conditions: [
            createEmptyRule(),
          ],
        },
      ],
    };

    render(
      <TestWrapper>
        <ConditionBuilder value={nestedExpression} onChange={vi.fn()} maxDepth={3} />
      </TestWrapper>
    );

    // Should show both AND and OR operators for nested groups
    expect(screen.getAllByText('AND').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('OR').length).toBeGreaterThanOrEqual(1);
  });
});
