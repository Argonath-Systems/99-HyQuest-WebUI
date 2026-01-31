import React, { useCallback, useMemo, useState } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  Connection,
  addEdge,
  MarkerType,
  NodeTypes,
  Position,
  Handle,
} from 'reactflow';
import 'reactflow/dist/style.css';

/**
 * Prerequisites Graph Component
 * 
 * Interactive graph visualization for quest prerequisites using React Flow.
 * Displays quest dependencies with drag-and-drop node positioning and
 * interactive edge creation.
 * 
 * Features:
 * - Quest nodes with status indicators (locked, available, complete)
 * - Directional edges showing prerequisite relationships
 * - Drag-and-drop node repositioning
 * - Click-to-connect for creating dependencies
 * - Mini-map for large graphs
 * - Node grouping by quest chain
 * - Export to JSON for server configuration
 * 
 * Specification Reference:
 * - HLR-QUEST-028: Quest Prerequisites System
 * - IMPL-PLAN-2026-Q1-NPC-QUEST-ANIMATION: Phase 7
 * 
 * @author Argonath Systems Team
 * @version 1.0.0
 * @since 2026-01-31
 */

// ============================================================================
// Types
// ============================================================================

export interface QuestPrerequisiteData {
  quests: QuestNodeData[];
  prerequisites: PrerequisiteEdge[];
}

export interface QuestNodeData {
  id: string;
  name: string;
  chain?: string; // Quest chain grouping
  status: QuestStatus;
  description?: string;
  level?: number;
  rewards?: string[];
  position?: { x: number; y: number };
}

export type QuestStatus = 'locked' | 'available' | 'in_progress' | 'complete' | 'failed';

export interface PrerequisiteEdge {
  source: string;
  target: string;
  type: PrerequisiteType;
  label?: string;
}

export type PrerequisiteType = 'required' | 'optional' | 'alternative';

interface PrerequisitesGraphProps {
  data: QuestPrerequisiteData;
  onNodeClick?: (quest: QuestNodeData) => void;
  onEdgeAdd?: (edge: PrerequisiteEdge) => void;
  onEdgeRemove?: (edgeId: string) => void;
  onNodeMove?: (nodeId: string, position: { x: number; y: number }) => void;
  readOnly?: boolean;
  selectedQuestId?: string;
  highlightChain?: string;
}

// ============================================================================
// Constants
// ============================================================================

const STATUS_COLORS: Record<QuestStatus, { bg: string; border: string; text: string }> = {
  locked: { bg: '#374151', border: '#4B5563', text: '#9CA3AF' },
  available: { bg: '#1E40AF', border: '#3B82F6', text: '#FFFFFF' },
  in_progress: { bg: '#B45309', border: '#F59E0B', text: '#FFFFFF' },
  complete: { bg: '#047857', border: '#10B981', text: '#FFFFFF' },
  failed: { bg: '#B91C1C', border: '#EF4444', text: '#FFFFFF' },
};

const EDGE_STYLES: Record<PrerequisiteType, { stroke: string; strokeDasharray?: string }> = {
  required: { stroke: '#EF4444' },
  optional: { stroke: '#6B7280', strokeDasharray: '5,5' },
  alternative: { stroke: '#8B5CF6', strokeDasharray: '3,3' },
};

// ============================================================================
// Custom Node Component
// ============================================================================

interface QuestNodeProps {
  data: QuestNodeData & {
    isSelected: boolean;
    isHighlighted: boolean;
    onClick: (quest: QuestNodeData) => void;
  };
}

const QuestNode: React.FC<QuestNodeProps> = ({ data }) => {
  const colors = STATUS_COLORS[data.status];

  return (
    <div
      className={`
        px-4 py-3 rounded-lg shadow-lg cursor-pointer
        transition-all duration-200
        ${data.isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900' : ''}
        ${data.isHighlighted ? 'opacity-100' : data.chain ? 'opacity-60' : 'opacity-100'}
      `}
      style={{
        backgroundColor: colors.bg,
        borderColor: colors.border,
        borderWidth: 2,
        borderStyle: 'solid',
        color: colors.text,
        minWidth: 150,
      }}
      onClick={() => data.onClick(data)}
    >
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: colors.border,
          width: 10,
          height: 10,
        }}
      />

      {/* Content */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs uppercase opacity-75">{data.status.replace('_', ' ')}</span>
          {data.level && (
            <span className="text-xs bg-black/20 px-1 rounded">Lv.{data.level}</span>
          )}
        </div>
        <span className="font-semibold text-sm">{data.name}</span>
        {data.chain && (
          <span className="text-xs opacity-75 mt-1">📜 {data.chain}</span>
        )}
      </div>

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: colors.border,
          width: 10,
          height: 10,
        }}
      />
    </div>
  );
};

const nodeTypes: NodeTypes = {
  questNode: QuestNode,
};

// ============================================================================
// Main Component
// ============================================================================

export const PrerequisitesGraph: React.FC<PrerequisitesGraphProps> = ({
  data,
  onNodeClick,
  onEdgeAdd,
  onEdgeRemove,
  onNodeMove,
  readOnly = false,
  selectedQuestId,
  highlightChain,
}) => {
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    edgeId: string;
  } | null>(null);

  // Convert data to React Flow format
  const initialNodes: Node[] = useMemo(() => {
    return data.quests.map((quest, index) => ({
      id: quest.id,
      type: 'questNode',
      position: quest.position || {
        x: (index % 5) * 200 + 50,
        y: Math.floor(index / 5) * 150 + 50,
      },
      data: {
        ...quest,
        isSelected: quest.id === selectedQuestId,
        isHighlighted: !highlightChain || quest.chain === highlightChain,
        onClick: (q: QuestNodeData) => onNodeClick?.(q),
      },
    }));
  }, [data.quests, selectedQuestId, highlightChain, onNodeClick]);

  const initialEdges: Edge[] = useMemo(() => {
    return data.prerequisites.map((prereq, index) => {
      const style = EDGE_STYLES[prereq.type];
      return {
        id: `${prereq.source}-${prereq.target}`,
        source: prereq.source,
        target: prereq.target,
        style: {
          stroke: style.stroke,
          strokeWidth: 2,
          strokeDasharray: style.strokeDasharray,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: style.stroke,
        },
        label: prereq.label,
        labelStyle: { fill: '#9CA3AF', fontWeight: 500 },
        labelBgStyle: { fill: '#1F2937', fillOpacity: 0.8 },
        animated: prereq.type === 'required',
      };
    });
  }, [data.prerequisites]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Handle new connection
  const onConnect = useCallback(
    (connection: Connection) => {
      if (readOnly || !connection.source || !connection.target) return;

      const newEdge: PrerequisiteEdge = {
        source: connection.source,
        target: connection.target,
        type: 'required',
      };

      onEdgeAdd?.(newEdge);

      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            style: EDGE_STYLES.required,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: EDGE_STYLES.required.stroke,
            },
            animated: true,
          },
          eds
        )
      );
    },
    [readOnly, onEdgeAdd, setEdges]
  );

  // Handle node drag end
  const onNodeDragStop = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (!readOnly) {
        onNodeMove?.(node.id, node.position);
      }
    },
    [readOnly, onNodeMove]
  );

  // Handle edge right-click (context menu)
  const onEdgeContextMenu = useCallback(
    (event: React.MouseEvent, edge: Edge) => {
      event.preventDefault();
      if (readOnly) return;

      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        edgeId: edge.id,
      });
    },
    [readOnly]
  );

  // Handle edge deletion from context menu
  const handleDeleteEdge = useCallback(() => {
    if (contextMenu) {
      onEdgeRemove?.(contextMenu.edgeId);
      setEdges((eds) => eds.filter((e) => e.id !== contextMenu.edgeId));
      setContextMenu(null);
    }
  }, [contextMenu, onEdgeRemove, setEdges]);

  // Close context menu on click away
  const handlePaneClick = useCallback(() => {
    setContextMenu(null);
  }, []);

  return (
    <div className="relative w-full h-full bg-gray-900 rounded-lg overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStop={onNodeDragStop}
        onEdgeContextMenu={onEdgeContextMenu}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[20, 20]}
        connectionLineStyle={{ stroke: '#6B7280', strokeWidth: 2 }}
        defaultEdgeOptions={{
          style: { strokeWidth: 2 },
        }}
      >
        <Background color="#374151" gap={20} />
        <Controls
          style={{
            backgroundColor: '#1F2937',
            borderRadius: 8,
            border: '1px solid #374151',
          }}
        />
        <MiniMap
          style={{
            backgroundColor: '#1F2937',
            border: '1px solid #374151',
          }}
          nodeColor={(node) => STATUS_COLORS[(node.data as QuestNodeData).status]?.bg || '#374151'}
        />
      </ReactFlow>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="absolute bg-gray-800 border border-gray-600 rounded shadow-lg py-1 z-50"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-gray-700"
            onClick={handleDeleteEdge}
          >
            Delete Edge
          </button>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-gray-800 border border-gray-700 rounded-lg p-3 space-y-2">
        <div className="text-xs font-semibold text-gray-400 mb-2">Legend</div>
        
        {/* Status Legend */}
        <div className="space-y-1">
          {Object.entries(STATUS_COLORS).map(([status, colors]) => (
            <div key={status} className="flex items-center space-x-2">
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: colors.bg, border: `1px solid ${colors.border}` }}
              />
              <span className="text-xs text-gray-400 capitalize">{status.replace('_', ' ')}</span>
            </div>
          ))}
        </div>

        {/* Edge Legend */}
        <div className="border-t border-gray-700 pt-2 mt-2 space-y-1">
          {Object.entries(EDGE_STYLES).map(([type, style]) => (
            <div key={type} className="flex items-center space-x-2">
              <div
                className="w-6 h-0 border-t-2"
                style={{
                  borderColor: style.stroke,
                  borderStyle: style.strokeDasharray ? 'dashed' : 'solid',
                }}
              />
              <span className="text-xs text-gray-400 capitalize">{type}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      {!readOnly && (
        <div className="absolute top-4 right-4 bg-gray-800/90 border border-gray-700 rounded-lg p-3 max-w-xs">
          <div className="text-xs text-gray-400 space-y-1">
            <div>• Drag nodes to reposition</div>
            <div>• Drag from handle to create edge</div>
            <div>• Right-click edge to delete</div>
            <div>• Click node for details</div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Auto-layout function using topological sort
 */
export function autoLayoutGraph(data: QuestPrerequisiteData): QuestPrerequisiteData {
  const { quests, prerequisites } = data;
  
  // Build adjacency list
  const incoming = new Map<string, Set<string>>();
  const outgoing = new Map<string, Set<string>>();
  
  quests.forEach(q => {
    incoming.set(q.id, new Set());
    outgoing.set(q.id, new Set());
  });
  
  prerequisites.forEach(p => {
    incoming.get(p.target)?.add(p.source);
    outgoing.get(p.source)?.add(p.target);
  });
  
  // Topological sort with levels
  const levels = new Map<string, number>();
  const queue: string[] = [];
  
  // Start with nodes that have no prerequisites
  quests.forEach(q => {
    if ((incoming.get(q.id)?.size || 0) === 0) {
      levels.set(q.id, 0);
      queue.push(q.id);
    }
  });
  
  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    const nodeLevel = levels.get(nodeId) || 0;
    
    outgoing.get(nodeId)?.forEach(targetId => {
      const currentLevel = levels.get(targetId);
      const newLevel = nodeLevel + 1;
      
      if (currentLevel === undefined || newLevel > currentLevel) {
        levels.set(targetId, newLevel);
      }
      
      // Check if all prerequisites have been processed
      const prereqs = incoming.get(targetId);
      const allProcessed = prereqs && [...prereqs].every(p => levels.has(p));
      
      if (allProcessed && !queue.includes(targetId)) {
        queue.push(targetId);
      }
    });
  }
  
  // Group by level and assign positions
  const levelGroups = new Map<number, string[]>();
  levels.forEach((level, nodeId) => {
    if (!levelGroups.has(level)) {
      levelGroups.set(level, []);
    }
    levelGroups.get(level)!.push(nodeId);
  });
  
  // Assign positions
  const updatedQuests = quests.map(quest => {
    const level = levels.get(quest.id) || 0;
    const group = levelGroups.get(level) || [];
    const indexInLevel = group.indexOf(quest.id);
    
    return {
      ...quest,
      position: {
        x: level * 250 + 50,
        y: indexInLevel * 150 + 50,
      },
    };
  });
  
  return {
    quests: updatedQuests,
    prerequisites,
  };
}

export default PrerequisitesGraph;
