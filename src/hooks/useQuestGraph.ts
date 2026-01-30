import { useCallback, useMemo } from 'react';
import {
  type Node,
  type Edge,
  type Connection,
  type NodeChange,
  type EdgeChange,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  useReactFlow,
} from '@xyflow/react';
import { validateQuest } from '../utils/questValidation';

// Counter for unique node IDs
let nodeIdCounter = 0;

/**
 * Generates a unique node ID with an incrementing counter.
 */
export const getNodeId = (): string => {
  nodeIdCounter += 1;
  return `node_${Date.now()}_${nodeIdCounter}`;
};

/**
 * Resets the node ID counter - useful for testing or when loading new quests.
 */
export const resetNodeIdCounter = (value = 0): void => {
  nodeIdCounter = value;
};

/**
 * Graph state containing nodes and edges.
 */
export interface GraphState {
  nodes: Node[];
  edges: Edge[];
}

/**
 * Options for the useQuestGraph hook.
 */
export interface UseQuestGraphOptions {
  /** Current graph state from history hook */
  graphState: GraphState;
  /** Setter for graph state from history hook */
  setGraphState: React.Dispatch<React.SetStateAction<GraphState>>;
}

/**
 * Return type for the useQuestGraph hook.
 */
export interface UseQuestGraphReturn {
  /** Current nodes in the graph */
  nodes: Node[];
  /** Current edges in the graph */
  edges: Edge[];
  /** Validation result for current graph state */
  validation: {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  };
  /** Handle ReactFlow node changes (selection, drag, resize, delete) */
  onNodesChange: (changes: NodeChange[]) => void;
  /** Handle ReactFlow edge changes (selection, delete) */
  onEdgesChange: (changes: EdgeChange[]) => void;
  /** Handle edge deletion */
  onEdgesDelete: (edgesToDelete: Edge[]) => void;
  /** Handle new connection between nodes */
  onConnect: (connection: Connection) => void;
  /** Handle drag over event for drop target */
  onDragOver: (event: DragEvent) => void;
  /** Handle drop event to create new node */
  onDrop: (event: DragEvent) => void;
  /** Update a node's data by ID */
  updateNode: (nodeId: string, data: Record<string, unknown>) => void;
  /** Delete a node and its connected edges */
  deleteNode: (nodeId: string) => void;
  /** Add a new node at the specified position */
  addNode: (type: string, position: { x: number; y: number }, data?: Record<string, unknown>) => Node;
  /** Find a node by ID */
  findNode: (nodeId: string) => Node | undefined;
}

/**
 * Hook for managing quest graph state including nodes, edges, and graph operations.
 * 
 * This hook centralizes all graph manipulation logic, providing a clean API for:
 * - Node and edge CRUD operations
 * - ReactFlow event handlers
 * - Graph validation
 * - Drag and drop functionality
 * 
 * @example
 * ```tsx
 * const { nodes, edges, onNodesChange, validation } = useQuestGraph({
 *   graphState,
 *   setGraphState,
 * });
 * ```
 */
export function useQuestGraph({
  graphState,
  setGraphState,
}: UseQuestGraphOptions): UseQuestGraphReturn {
  const { screenToFlowPosition } = useReactFlow();

  // Destructure for convenience
  const { nodes, edges } = graphState;

  // Memoized validation
  const validation = useMemo(
    () => validateQuest(nodes, edges),
    [nodes, edges]
  );

  // ============================================================================
  // ReactFlow Event Handlers
  // ============================================================================

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setGraphState((prev) => ({
        ...prev,
        nodes: applyNodeChanges(changes, prev.nodes),
      }));
    },
    [setGraphState]
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setGraphState((prev) => ({
        ...prev,
        edges: applyEdgeChanges(changes, prev.edges),
      }));
    },
    [setGraphState]
  );

  const onEdgesDelete = useCallback(
    (edgesToDelete: Edge[]) => {
      setGraphState((prev) => ({
        ...prev,
        edges: prev.edges.filter(
          (edge) => !edgesToDelete.some((e) => e.id === edge.id)
        ),
      }));
    },
    [setGraphState]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const edge: Edge = {
        ...connection,
        id: `edge_${Date.now()}`,
        type: 'smoothstep',
        animated: true,
      };
      setGraphState((prev) => ({
        ...prev,
        edges: addEdge(edge, prev.edges),
      }));
    },
    [setGraphState]
  );

  // ============================================================================
  // Drag and Drop Handlers
  // ============================================================================

  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }, []);

  const onDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault();

      if (!event.dataTransfer) return;

      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: getNodeId(),
        type,
        position,
        data: {
          label: `New ${type}`,
          config: {},
        },
      };

      setGraphState((prev) => ({
        ...prev,
        nodes: [...prev.nodes, newNode],
      }));
    },
    [screenToFlowPosition, setGraphState]
  );

  // ============================================================================
  // Node Operations
  // ============================================================================

  const updateNode = useCallback(
    (nodeId: string, data: Record<string, unknown>) => {
      setGraphState((prev) => ({
        ...prev,
        nodes: prev.nodes.map((node) =>
          node.id === nodeId ? { ...node, data } : node
        ),
      }));
    },
    [setGraphState]
  );

  const deleteNode = useCallback(
    (nodeId: string) => {
      setGraphState((prev) => ({
        nodes: prev.nodes.filter((node) => node.id !== nodeId),
        edges: prev.edges.filter(
          (edge) => edge.source !== nodeId && edge.target !== nodeId
        ),
      }));
    },
    [setGraphState]
  );

  const addNode = useCallback(
    (
      type: string,
      position: { x: number; y: number },
      data?: Record<string, unknown>
    ): Node => {
      const newNode: Node = {
        id: getNodeId(),
        type,
        position,
        data: {
          label: `New ${type}`,
          config: {},
          ...data,
        },
      };

      setGraphState((prev) => ({
        ...prev,
        nodes: [...prev.nodes, newNode],
      }));

      return newNode;
    },
    [setGraphState]
  );

  const findNode = useCallback(
    (nodeId: string): Node | undefined => {
      return nodes.find((node) => node.id === nodeId);
    },
    [nodes]
  );

  // ============================================================================
  // Return API
  // ============================================================================

  return {
    nodes,
    edges,
    validation,
    onNodesChange,
    onEdgesChange,
    onEdgesDelete,
    onConnect,
    onDragOver,
    onDrop,
    updateNode,
    deleteNode,
    addNode,
    findNode,
  };
}
