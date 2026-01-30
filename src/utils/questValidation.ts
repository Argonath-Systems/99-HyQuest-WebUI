import type { Node, Edge } from '@xyflow/react';

export interface ValidationResult {
  isValid: boolean;
  warnings: string[];
  errors: string[];
}

export interface CycleInfo {
  hasCycle: boolean;
  cycleNodes: string[];
  cyclePath: string[];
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

  // Check for cycles in the quest graph
  const cycleInfo = detectCycles(nodes, edges);
  if (cycleInfo.hasCycle) {
    const nodeLabels = cycleInfo.cyclePath.map(id => {
      const node = nodes.find(n => n.id === id);
      return node?.data?.label || id;
    });
    errors.push(`🔄 Cycle detected: ${nodeLabels.join(' → ')} → ${nodeLabels[0]}. Cycles can cause infinite loops in quest progression.`);
  }

  // Check for invalid connection types
  const connectionErrors = validateConnections(nodes, edges);
  errors.push(...connectionErrors);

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

  // Check for multiple root nodes
  const rootNodes = nodes.filter(n => n.type === 'questRoot');
  if (rootNodes.length > 1) {
    warnings.push(`⚠️ Multiple Quest Root nodes found (${rootNodes.length}). Only one root is recommended.`);
  }

  const isValid = errors.length === 0;
  return { isValid, warnings, errors };
}

/**
 * Detect cycles in the quest graph using DFS with coloring
 * White (0) = unvisited, Gray (1) = in current path, Black (2) = fully processed
 */
export function detectCycles(nodes: Node[], edges: Edge[]): CycleInfo {
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Map<string, number>();
  const parent = new Map<string, string | null>();
  
  // Initialize all nodes as white (unvisited)
  nodes.forEach(node => color.set(node.id, WHITE));
  
  // Build adjacency list
  const adjacency = new Map<string, string[]>();
  nodes.forEach(node => adjacency.set(node.id, []));
  edges.forEach(edge => {
    const neighbors = adjacency.get(edge.source) || [];
    neighbors.push(edge.target);
    adjacency.set(edge.source, neighbors);
  });
  
  let cycleStart: string | null = null;
  let cycleEnd: string | null = null;
  
  function dfs(nodeId: string): boolean {
    color.set(nodeId, GRAY);
    
    const neighbors = adjacency.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (color.get(neighbor) === GRAY) {
        // Found a back edge - cycle detected
        cycleStart = neighbor;
        cycleEnd = nodeId;
        return true;
      }
      if (color.get(neighbor) === WHITE) {
        parent.set(neighbor, nodeId);
        if (dfs(neighbor)) {
          return true;
        }
      }
    }
    
    color.set(nodeId, BLACK);
    return false;
  }
  
  // Run DFS from each unvisited node
  for (const node of nodes) {
    if (color.get(node.id) === WHITE) {
      parent.set(node.id, null);
      if (dfs(node.id)) {
        // Reconstruct cycle path
        const cyclePath: string[] = [];
        let current: string | null = cycleEnd;
        while (current !== null && current !== cycleStart) {
          cyclePath.push(current);
          current = parent.get(current) ?? null;
        }
        if (cycleStart !== null) {
          cyclePath.push(cycleStart);
        }
        cyclePath.reverse();
        
        return {
          hasCycle: true,
          cycleNodes: [...new Set(cyclePath)],
          cyclePath
        };
      }
    }
  }
  
  return { hasCycle: false, cycleNodes: [], cyclePath: [] };
}

/**
 * Validate node connections according to allowed connection rules
 */
export function validateConnections(nodes: Node[], edges: Edge[]): string[] {
  const errors: string[] = [];
  
  // Build node type lookup
  const nodeTypeMap = new Map<string, string>();
  nodes.forEach(node => nodeTypeMap.set(node.id, node.type || 'unknown'));
  
  // Define connection rules: what types can connect TO each node type
  const allowedIncoming: Record<string, string[]> = {
    'questRoot': [], // Root should have no incoming connections
    'questSuccess': ['objective', 'reward', 'condition', 'dialog', 'stage', 'timer', 'combat', 'check', 'location', 'reputation'],
    'questFailure': ['objective', 'condition', 'dialog', 'stage', 'timer', 'combat', 'check'],
    'reward': ['objective', 'condition', 'dialog', 'stage', 'combat', 'check'],
    'comment': [], // Comments shouldn't be connected
  };
  
  // Define connection rules: what types can connect FROM each node type
  const allowedOutgoing: Record<string, string[]> = {
    'questSuccess': [], // Terminal - no outgoing
    'questFailure': [], // Terminal - no outgoing  
    'comment': [], // Comments shouldn't connect to anything
  };
  
  for (const edge of edges) {
    const sourceType = nodeTypeMap.get(edge.source) || 'unknown';
    const targetType = nodeTypeMap.get(edge.target) || 'unknown';
    
    // Check if target allows this source type
    if (allowedIncoming[targetType]) {
      if (allowedIncoming[targetType].length === 0 && targetType === 'questRoot') {
        const sourceNode = nodes.find(n => n.id === edge.source);
        const sourceLabel = sourceNode?.data?.label || edge.source;
        errors.push(`❌ Quest Root cannot have incoming connections (from "${sourceLabel}")`);
      }
    }
    
    // Check if source can have outgoing connections
    if (allowedOutgoing[sourceType] !== undefined && allowedOutgoing[sourceType].length === 0) {
      const sourceNode = nodes.find(n => n.id === edge.source);
      const targetNode = nodes.find(n => n.id === edge.target);
      const sourceLabel = sourceNode?.data?.label || edge.source;
      const targetLabel = targetNode?.data?.label || edge.target;
      errors.push(`❌ ${sourceType} nodes cannot have outgoing connections ("${sourceLabel}" → "${targetLabel}")`);
    }
  }
  
  return errors;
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
