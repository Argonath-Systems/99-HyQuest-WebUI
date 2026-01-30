import { Group, Button, Badge, Tooltip, Title } from '@mantine/core';
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconUpload,
  IconDownload,
  IconSettings,
  IconPlayerPlay,
  IconAlertTriangle,
} from '@tabler/icons-react';

/**
 * Props for the EditorToolbar component.
 */
export interface EditorToolbarProps {
  /** Validation warnings to display */
  warnings: string[];
  /** Whether undo is available */
  canUndo: boolean;
  /** Whether redo is available */
  canRedo: boolean;
  /** Undo action callback */
  onUndo: () => void;
  /** Redo action callback */
  onRedo: () => void;
  /** Import action callback */
  onImport: () => void;
  /** Export action callback */
  onExport: () => void;
  /** Settings (metadata editor) action callback */
  onSettings: () => void;
  /** Test (simulator) action callback */
  onTest: () => void;
}

/**
 * Toolbar component for the quest editor.
 * 
 * Displays:
 * - Application title
 * - Validation warnings badge
 * - Undo/Redo buttons
 * - Import/Export buttons
 * - Settings button
 * - Test button
 * 
 * @example
 * ```tsx
 * <EditorToolbar
 *   warnings={validation.warnings}
 *   canUndo={canUndo}
 *   canRedo={canRedo}
 *   onUndo={undo}
 *   onRedo={redo}
 *   onImport={handleImport}
 *   onExport={handleExport}
 *   onSettings={() => setMetadataEditorOpened(true)}
 *   onTest={() => setSimulatorOpened(true)}
 * />
 * ```
 */
export function EditorToolbar({
  warnings,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onImport,
  onExport,
  onSettings,
  onTest,
}: EditorToolbarProps) {
  return (
    <Group h="100%" px="md" justify="space-between">
      {/* Left side - Title and warnings */}
      <Group>
        <Title order={4} c="gold">
          The King's Canvas
        </Title>
        {warnings.length > 0 && (
          <Tooltip label={warnings.join('\n')} multiline w={300}>
            <Badge
              color="yellow"
              variant="filled"
              leftSection={<IconAlertTriangle size={12} />}
              style={{ cursor: 'pointer' }}
            >
              {warnings.length} Warning{warnings.length > 1 ? 's' : ''}
            </Badge>
          </Tooltip>
        )}
      </Group>

      {/* Right side - Action buttons */}
      <Group>
        <Button
          leftSection={<IconArrowBackUp size={16} />}
          variant="subtle"
          color="gray"
          size="compact-sm"
          onClick={onUndo}
          disabled={!canUndo}
        >
          Undo
        </Button>
        <Button
          leftSection={<IconArrowForwardUp size={16} />}
          variant="subtle"
          color="gray"
          size="compact-sm"
          onClick={onRedo}
          disabled={!canRedo}
        >
          Redo
        </Button>
        <Button
          leftSection={<IconUpload size={16} />}
          variant="subtle"
          color="gray"
          size="compact-sm"
          onClick={onImport}
        >
          Import
        </Button>
        <Button
          leftSection={<IconSettings size={16} />}
          variant="subtle"
          color="gold"
          size="compact-sm"
          onClick={onSettings}
        >
          Settings
        </Button>
        <Button
          leftSection={<IconPlayerPlay size={16} />}
          variant="light"
          color="blue"
          onClick={onTest}
        >
          Test
        </Button>
        <Button
          leftSection={<IconDownload size={16} />}
          color="gold"
          onClick={onExport}
        >
          Export
        </Button>
      </Group>
    </Group>
  );
}
