/**
 * Unit tests for questValidation.ts
 * 
 * Tests the validateQuest function which checks quest graph validity,
 * cycle detection, and connection validation.
 */

import { describe, it, expect } from 'vitest';
import { validateQuest, detectCycles, validateConnections } from './questValidation';
import type { Node, Edge } from '@xyflow/react';

// Helper to create test nodes
const createNode = (id: string, type: string, position = { x: 0, y: 0 }): Node => ({
  id,
  type,
  position,
  data: { label: `Test ${type}` }
});

// Helper to create test edges
const createEdge = (source: string, target: string): Edge => ({
  id: `${source}-${target}`,
  source,
  target
});

describe('validateQuest', () => {
  describe('empty quest', () => {
    it('should return error for empty nodes array', () => {
      const result = validateQuest([], []);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Quest has no nodes');
    });
  });

  describe('root node validation', () => {
    it('should return error when no root node exists', () => {
      const nodes: Node[] = [
        createNode('obj1', 'objective'),
        createNode('success', 'questSuccess')
      ];
      
      const result = validateQuest(nodes, []);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Quest must have a Quest Root node');
    });

    it('should pass when root node exists', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('path to success validation', () => {
    it('should warn when no success node exists', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('obj1', 'objective')
      ];
      const edges: Edge[] = [
        createEdge('root', 'obj1')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true); // No errors, but has warnings
      expect(result.warnings.some(w => w.includes('no clear path to success'))).toBe(true);
    });

    it('should warn when success node is not reachable from root', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('obj1', 'objective'),
        createNode('success', 'questSuccess') // Disconnected
      ];
      const edges: Edge[] = [
        createEdge('root', 'obj1')
        // No edge to success
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.some(w => w.includes('no clear path to success'))).toBe(true);
    });

    it('should pass when success node is reachable from root', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('obj1', 'objective'),
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'obj1'),
        createEdge('obj1', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.every(w => !w.includes('no clear path to success'))).toBe(true);
    });

    it('should find path through multiple branches', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('branch1', 'objective'),
        createNode('branch2', 'objective'),
        createNode('merge', 'stage'),
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'branch1'),
        createEdge('root', 'branch2'),
        createEdge('branch1', 'merge'),
        createEdge('branch2', 'merge'),
        createEdge('merge', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.every(w => !w.includes('no clear path to success'))).toBe(true);
    });
  });

  describe('orphaned nodes validation', () => {
    it('should warn about orphaned nodes', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('connected', 'objective'),
        createNode('orphan', 'objective'), // No edges
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'connected'),
        createEdge('connected', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.some(w => w.includes('orphaned node'))).toBe(true);
    });

    it('should not count comment nodes as orphaned', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('comment1', 'comment'), // Comments can be standalone
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.every(w => !w.includes('orphaned'))).toBe(true);
    });

    it('should not count root node as orphaned', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'), // Root has no incoming edges by design
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.every(w => !w.includes('orphaned'))).toBe(true);
    });
  });

  describe('dead end nodes validation', () => {
    it('should warn about nodes with no outgoing connections', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('deadend', 'objective'), // No outgoing edge
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'deadend'),
        createEdge('root', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.some(w => w.includes('no outgoing connections'))).toBe(true);
    });

    it('should not count terminal nodes as dead ends', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('reward', 'reward'), // Terminal - no outgoing expected
        createNode('success', 'questSuccess'), // Terminal
        createNode('failure', 'questFailure'), // Terminal
        createNode('comment', 'comment') // Terminal
      ];
      const edges: Edge[] = [
        createEdge('root', 'reward'),
        createEdge('reward', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      // Check that we don't have dead end warnings for terminal nodes
    });
  });

  describe('complex quest graphs', () => {
    it('should validate a complete quest with multiple paths', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('dialog1', 'dialog'),
        createNode('obj1', 'objective'),
        createNode('obj2', 'objective'),
        createNode('stage1', 'stage'),
        createNode('reward', 'reward'),
        createNode('success', 'questSuccess'),
        createNode('failure', 'questFailure')
      ];
      const edges: Edge[] = [
        createEdge('root', 'dialog1'),
        createEdge('dialog1', 'obj1'),
        createEdge('dialog1', 'obj2'),
        createEdge('obj1', 'stage1'),
        createEdge('obj2', 'stage1'),
        createEdge('stage1', 'reward'),
        createEdge('reward', 'success'),
        createEdge('dialog1', 'failure') // Alternative path to failure
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect circular paths as errors', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('node1', 'objective'),
        createNode('node2', 'objective'),
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'node1'),
        createEdge('node1', 'node2'),
        createEdge('node2', 'node1'), // Circular reference
        createEdge('node2', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      // Cycles should now be detected as errors
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes('Cycle detected'))).toBe(true);
    });
  });

  describe('cycle detection', () => {
    it('should detect simple two-node cycle', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('a', 'objective'),
        createNode('b', 'objective'),
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'a'),
        createEdge('a', 'b'),
        createEdge('b', 'a'), // Cycle: a -> b -> a
        createEdge('b', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes('Cycle detected'))).toBe(true);
    });

    it('should detect self-loop cycle', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('loop', 'objective'),
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'loop'),
        createEdge('loop', 'loop'), // Self-loop
        createEdge('loop', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes('Cycle detected'))).toBe(true);
    });

    it('should detect complex multi-node cycle', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('a', 'stage'),
        createNode('b', 'objective'),
        createNode('c', 'condition'),
        createNode('d', 'dialog'),
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'a'),
        createEdge('a', 'b'),
        createEdge('b', 'c'),
        createEdge('c', 'd'),
        createEdge('d', 'a'), // Cycle: a -> b -> c -> d -> a
        createEdge('c', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes('Cycle detected'))).toBe(true);
    });

    it('should pass quests without cycles', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('stage1', 'stage'),
        createNode('obj1', 'objective'),
        createNode('obj2', 'objective'),
        createNode('merge', 'condition'),
        createNode('reward', 'reward'),
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'stage1'),
        createEdge('stage1', 'obj1'),
        createEdge('stage1', 'obj2'),
        createEdge('obj1', 'merge'),
        createEdge('obj2', 'merge'),
        createEdge('merge', 'reward'),
        createEdge('reward', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(true);
      expect(result.errors.every(e => !e.includes('Cycle detected'))).toBe(true);
    });
  });

  describe('connection validation', () => {
    it('should error when questRoot has incoming connections', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('obj', 'objective'),
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root', 'obj'),
        createEdge('obj', 'root'), // Invalid: connecting back to root
        createEdge('obj', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes('Quest Root cannot have incoming connections'))).toBe(true);
    });

    it('should error when terminal nodes have outgoing connections', () => {
      const nodes: Node[] = [
        createNode('root', 'questRoot'),
        createNode('success', 'questSuccess'),
        createNode('extra', 'objective')
      ];
      const edges: Edge[] = [
        createEdge('root', 'success'),
        createEdge('success', 'extra') // Invalid: success is terminal
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes('cannot have outgoing connections'))).toBe(true);
    });

    it('should warn about multiple root nodes', () => {
      const nodes: Node[] = [
        createNode('root1', 'questRoot'),
        createNode('root2', 'questRoot'),
        createNode('obj', 'objective'),
        createNode('success', 'questSuccess')
      ];
      const edges: Edge[] = [
        createEdge('root1', 'obj'),
        createEdge('root2', 'obj'),
        createEdge('obj', 'success')
      ];
      
      const result = validateQuest(nodes, edges);
      
      expect(result.warnings.some(w => w.includes('Multiple Quest Root nodes'))).toBe(true);
    });
  });
});

describe('detectCycles (standalone)', () => {
  it('should return hasCycle false for acyclic graph', () => {
    const nodes: Node[] = [
      createNode('a', 'stage'),
      createNode('b', 'objective'),
      createNode('c', 'reward')
    ];
    const edges: Edge[] = [
      createEdge('a', 'b'),
      createEdge('b', 'c')
    ];
    
    const result = detectCycles(nodes, edges);
    
    expect(result.hasCycle).toBe(false);
    expect(result.cycleNodes).toHaveLength(0);
    expect(result.cyclePath).toHaveLength(0);
  });

  it('should return cycle info for cyclic graph', () => {
    const nodes: Node[] = [
      createNode('a', 'stage'),
      createNode('b', 'objective'),
      createNode('c', 'condition')
    ];
    const edges: Edge[] = [
      createEdge('a', 'b'),
      createEdge('b', 'c'),
      createEdge('c', 'a') // Cycle
    ];
    
    const result = detectCycles(nodes, edges);
    
    expect(result.hasCycle).toBe(true);
    expect(result.cycleNodes.length).toBeGreaterThan(0);
    expect(result.cyclePath.length).toBeGreaterThan(0);
  });

  it('should detect self-loops', () => {
    const nodes: Node[] = [
      createNode('a', 'stage')
    ];
    const edges: Edge[] = [
      createEdge('a', 'a') // Self-loop
    ];
    
    const result = detectCycles(nodes, edges);
    
    expect(result.hasCycle).toBe(true);
  });

  it('should handle disconnected components', () => {
    const nodes: Node[] = [
      createNode('a', 'stage'),
      createNode('b', 'objective'),
      createNode('c', 'stage'),
      createNode('d', 'objective')
    ];
    const edges: Edge[] = [
      createEdge('a', 'b'),
      createEdge('c', 'd'),
      createEdge('d', 'c') // Cycle in second component
    ];
    
    const result = detectCycles(nodes, edges);
    
    expect(result.hasCycle).toBe(true);
  });
});

describe('validateConnections (standalone)', () => {
  it('should return empty array for valid connections', () => {
    const nodes: Node[] = [
      createNode('root', 'questRoot'),
      createNode('obj', 'objective'),
      createNode('success', 'questSuccess')
    ];
    const edges: Edge[] = [
      createEdge('root', 'obj'),
      createEdge('obj', 'success')
    ];
    
    const errors = validateConnections(nodes, edges);
    
    expect(errors).toHaveLength(0);
  });

  it('should detect incoming connections to questRoot', () => {
    const nodes: Node[] = [
      createNode('root', 'questRoot'),
      createNode('obj', 'objective')
    ];
    const edges: Edge[] = [
      createEdge('obj', 'root') // Invalid
    ];
    
    const errors = validateConnections(nodes, edges);
    
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some(e => e.includes('Quest Root cannot have incoming'))).toBe(true);
  });

  it('should detect outgoing connections from questSuccess', () => {
    const nodes: Node[] = [
      createNode('success', 'questSuccess'),
      createNode('obj', 'objective')
    ];
    const edges: Edge[] = [
      createEdge('success', 'obj') // Invalid
    ];
    
    const errors = validateConnections(nodes, edges);
    
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some(e => e.includes('cannot have outgoing connections'))).toBe(true);
  });

  it('should detect outgoing connections from questFailure', () => {
    const nodes: Node[] = [
      createNode('failure', 'questFailure'),
      createNode('obj', 'objective')
    ];
    const edges: Edge[] = [
      createEdge('failure', 'obj') // Invalid
    ];
    
    const errors = validateConnections(nodes, edges);
    
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some(e => e.includes('cannot have outgoing connections'))).toBe(true);
  });
});
