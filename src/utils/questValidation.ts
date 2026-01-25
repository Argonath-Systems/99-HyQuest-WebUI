import type { Node, Edge } from '@xyflow/react';

export interface ValidationResult {
  isValid: boolean;
  warnings: string[];
  errors: string[];
}

export function validateQuest(nodes: Node[], edges: Edge[]): ValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];

  // Check if there's at least  one node
  if (nodes.length === 0) {
    errors.push('Quest has no nodes');
    return { isValid: false, warnings, errors };
  }

  // Find the root node
  const rootNode = nodes.find(n => n.type === 'questRoot');
  if (!rootNode) {
    errors.push('Quest must have a Quest Root node');
    return { isValid: false, warnings, errors };
  }

  // Find all success and failure nodes
  const successNodes = nodes.filter(n => n.type === 'questSuccess');

  // Check if there's at least one path to success
  const hasPathToSuccess = successNodes.length > 0 && hasPathBetweenNodes(rootNode.id, successNodes.map(n => n.id), nodes, edges);

  if (!hasPathToSuccess) {
    warnings.push('⚠️ Quest has no clear path to success. Add a Quest Success node and connect it.');
  }

  // Check for orphaned nodes (nodes with no incoming or outgoing edges)
  const orphanedNodes = nodes.filter(node => {
    if (node.type === 'questRoot' || node.type === 'comment') return false;
    const hasIncoming = edges.some(e => e.target === node.id);
    const hasOutgoing = edges.some(e => e.source === node.id);
    return !hasIncoming && !hasOutgoing;
  });

  if (orphanedNodes.length > 0) {
    warnings.push(`${orphanedNodes.length} orphaned node(s) found (not connected to quest flow)`);
  }

  // Check for nodes with no outgoing edges (dead ends) except terminal nodes
  const terminalTypes = ['questSuccess', 'questFailure', 'reward', 'comment'];
  const deadEndNodes = nodes.filter(node => {
    if (terminalTypes.includes(node.type || '')) return false;
    return !edges.some(e => e.source === node.id);
  });

  if (deadEndNodes.length > 0) {
    warnings.push(`${deadEndNodes.length} node(s) have no outgoing connections`);
  }

  const isValid = errors.length === 0;
  return { isValid, warnings, errors };
}

/**
 * Check if there's a path between source and any of the target nodes using BFS
 */
function hasPathBetweenNodes(sourceId: string, targetIds: string[], _nodes: Node[], edges: Edge[]): boolean {
  const visited = new Set<string>();
  const queue = [sourceId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    
    if (targetIds.includes(currentId)) {
      return true;
    }

    if (visited.has(currentId)) continue;
    visited.add(currentId);

    // Find all nodes connected from current node
    const outgoingEdges = edges.filter(e => e.source === currentId);
    for (const edge of outgoingEdges) {
      if (!visited.has(edge.target)) {
        queue.push(edge.target);
      }
    }
  }

  return false;
}
