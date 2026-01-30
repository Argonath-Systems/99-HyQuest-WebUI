import { useCallback } from 'react';
import type { Node, Edge } from '@xyflow/react';
import { notifications } from '@mantine/notifications';
import { validateQuest } from '../utils/questValidation';
import {
  convertBetterQuestingQuest,
  convertCustomNPCsQuest,
} from '../utils/questConverters';

/**
 * Quest metadata structure
 */
interface QuestMetadata {
  title?: string;
  description?: string;
  category?: string;
  type?: string;
  isDraft?: boolean;
}

/**
 * Quest definition structure
 */
interface QuestDefinition {
  id: string;
  nodes: Node[];
  edges: Edge[];
  metadata?: QuestMetadata;
}

/**
 * Options for the useFileOperations hook.
 */
export interface UseFileOperationsOptions {
  /** Current nodes in the graph */
  nodes: Node[];
  /** Current edges in the graph */
  edges: Edge[];
  /** Current quest state */
  quest: QuestDefinition | null;
  /** Function to reset the history with new state */
  resetHistory: (state: { nodes: Node[]; edges: Edge[] }) => void;
  /** Function to update quest state */
  setQuest: React.Dispatch<React.SetStateAction<QuestDefinition | null>>;
  /** Function to set initial state for unsaved changes tracking */
  setInitialState: (state: string) => void;
  /** Whether there are unsaved changes */
  hasUnsavedChanges: boolean;
}

/**
 * Return type for the useFileOperations hook.
 */
export interface UseFileOperationsReturn {
  /** Create a new empty quest */
  handleNewQuest: () => void;
  /** Import quest from file (supports HyQuest, CustomNPCs, BetterQuesting formats) */
  handleImport: () => void;
  /** Export current quest to JSON file */
  handleExport: () => void;
}

/**
 * Hook for managing file operations including import, export, and creating new quests.
 * 
 * Supports multiple quest formats:
 * - HyQuest native format
 * - CustomNPCs format (auto-converted)
 * - BetterQuesting format (auto-converted)
 * 
 * @example
 * ```tsx
 * const { handleNewQuest, handleImport, handleExport } = useFileOperations({
 *   nodes,
 *   edges,
 *   quest,
 *   resetHistory,
 *   setQuest,
 *   setInitialState,
 *   hasUnsavedChanges,
 * });
 * ```
 */
export function useFileOperations({
  nodes,
  edges,
  quest,
  resetHistory,
  setQuest,
  setInitialState,
  hasUnsavedChanges,
}: UseFileOperationsOptions): UseFileOperationsReturn {
  /**
   * Creates a new empty quest with a single root node.
   * Prompts user if there are unsaved changes.
   */
  const handleNewQuest = useCallback(() => {
    if (hasUnsavedChanges) {
      if (!confirm('You have unsaved changes. Create a new quest anyway?')) {
        return;
      }
    }

    const initialNode: Node = {
      id: 'root',
      type: 'questRoot',
      position: { x: 250, y: 100 },
      data: { label: 'New Quest', config: { frequency: 'ONCE', cooldown: 0 } },
    };

    const metadata = {
      title: 'New Quest',
      description: '',
      category: '',
      type: 'STATIC',
      isDraft: true,
    };

    resetHistory({ nodes: [initialNode], edges: [] });
    setQuest({
      id: 'new',
      nodes: [initialNode] as unknown as QuestDefinition['nodes'],
      edges: [],
      metadata,
    });

    setInitialState(
      JSON.stringify({
        nodes: [initialNode],
        edges: [],
        metadata,
      })
    );

    notifications.show({
      title: 'New Quest Created',
      message: 'Starting with a fresh quest',
      color: 'green',
    });
  }, [hasUnsavedChanges, resetHistory, setQuest, setInitialState]);

  /**
   * Opens a file picker and imports quest data.
   * Auto-detects format (HyQuest, CustomNPCs, BetterQuesting) and converts if needed.
   */
  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content);

          // Format detection and conversion
          let importedNodes = [];
          let importedEdges = [];
          let importedMetadata = null;

          if (data.nodes && data.edges) {
            // Native HyQuest format
            importedNodes = data.nodes;
            importedEdges = data.edges;
            importedMetadata = data.metadata;
          } else if (data.questID !== undefined && data.tasks) {
            // Likely Better Questing
            const converted = convertBetterQuestingQuest(data);
            importedNodes = converted.nodes;
            importedEdges = converted.edges;
            importedMetadata = converted.metadata;
            notifications.show({
              title: 'Converted',
              message: 'Detected BetterQuesting format',
              color: 'blue',
            });
          } else if (data.Id !== undefined && data.Type !== undefined) {
            // Likely CustomNPCs
            const converted = convertCustomNPCsQuest(data);
            importedNodes = converted.nodes;
            importedEdges = converted.edges;
            importedMetadata = converted.metadata;
            notifications.show({
              title: 'Converted',
              message: 'Detected CustomNPCs format',
              color: 'blue',
            });
          } else if (data.quest?.nodes) {
            // Wrapped HyQuest export
            importedNodes = data.quest.nodes;
            importedEdges = data.quest.edges;
            importedMetadata = data.quest.metadata;
          } else {
            throw new Error('Unknown Quest Format');
          }

          resetHistory({
            nodes: importedNodes,
            edges: importedEdges,
          });

          if (importedMetadata) {
            setQuest((prev: QuestDefinition | null) =>
              prev ? { ...prev, metadata: importedMetadata } : null
            );
          }

          notifications.show({
            title: 'Import Successful',
            message: 'Quest data loaded.',
            color: 'green',
          });
        } catch {
          notifications.show({
            title: 'Import Failed',
            message: 'Invalid JSON or unsupported format',
            color: 'red',
          });
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [resetHistory, setQuest]);

  /**
   * Exports the current quest to a JSON file.
   * Validates the quest before export and warns about any issues.
   */
  const handleExport = useCallback(() => {
    // Validate quest before export
    const validation = validateQuest(nodes, edges);

    if (!validation.isValid) {
      notifications.show({
        title: 'Export Error',
        message: `Cannot export: ${validation.errors.join(', ')}`,
        color: 'red',
      });
      return;
    }

    if (validation.warnings.length > 0) {
      const proceed = confirm(
        `Quest has warnings:\n\n${validation.warnings.join('\n')}\n\nExport anyway?`
      );
      if (!proceed) return;
    }

    const data = JSON.stringify(
      {
        quest: {
          nodes,
          edges,
          metadata: quest?.metadata,
        },
      },
      null,
      2
    );

    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${quest?.metadata?.title || 'quest'}.json`;
    a.click();
    URL.revokeObjectURL(url);

    notifications.show({
      title: 'Export Successful',
      message: 'Quest exported successfully',
      color: 'green',
    });
  }, [nodes, edges, quest]);

  return {
    handleNewQuest,
    handleImport,
    handleExport,
  };
}
