/**
 * Component Tests for EditorToolbar
 * 
 * Tests the editor toolbar component which displays:
 * - Application title
 * - Validation warnings badge
 * - Undo/Redo buttons
 * - Import/Export/Settings/Test buttons
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { EditorToolbar, type EditorToolbarProps } from './EditorToolbar';

// Wrapper component for Mantine context
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

// Default props for testing
const createDefaultProps = (): EditorToolbarProps => ({
  warnings: [],
  canUndo: false,
  canRedo: false,
  onUndo: vi.fn(),
  onRedo: vi.fn(),
  onImport: vi.fn(),
  onExport: vi.fn(),
  onSettings: vi.fn(),
  onTest: vi.fn(),
});

describe('EditorToolbar', () => {
  let defaultProps: EditorToolbarProps;

  beforeEach(() => {
    defaultProps = createDefaultProps();
  });

  describe('Rendering', () => {
    it('renders the application title', () => {
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} />
        </TestWrapper>
      );

      expect(screen.getByText("The King's Canvas")).toBeInTheDocument();
    });

    it('renders all action buttons', () => {
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} />
        </TestWrapper>
      );

      expect(screen.getByRole('button', { name: /undo/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /redo/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /import/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /settings/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /test/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /export/i })).toBeInTheDocument();
    });

    it('does not show warning badge when there are no warnings', () => {
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} warnings={[]} />
        </TestWrapper>
      );

      expect(screen.queryByText(/warning/i)).not.toBeInTheDocument();
    });

    it('shows warning badge with count when warnings exist', () => {
      render(
        <TestWrapper>
          <EditorToolbar
            {...defaultProps}
            warnings={['Warning 1', 'Warning 2']}
          />
        </TestWrapper>
      );

      expect(screen.getByText('2 Warnings')).toBeInTheDocument();
    });

    it('shows singular "Warning" for single warning', () => {
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} warnings={['Single warning']} />
        </TestWrapper>
      );

      expect(screen.getByText('1 Warning')).toBeInTheDocument();
    });
  });

  describe('Undo/Redo State', () => {
    it('disables undo button when canUndo is false', () => {
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} canUndo={false} />
        </TestWrapper>
      );

      const undoButton = screen.getByRole('button', { name: /undo/i });
      expect(undoButton).toBeDisabled();
    });

    it('enables undo button when canUndo is true', () => {
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} canUndo={true} />
        </TestWrapper>
      );

      const undoButton = screen.getByRole('button', { name: /undo/i });
      expect(undoButton).not.toBeDisabled();
    });

    it('disables redo button when canRedo is false', () => {
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} canRedo={false} />
        </TestWrapper>
      );

      const redoButton = screen.getByRole('button', { name: /redo/i });
      expect(redoButton).toBeDisabled();
    });

    it('enables redo button when canRedo is true', () => {
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} canRedo={true} />
        </TestWrapper>
      );

      const redoButton = screen.getByRole('button', { name: /redo/i });
      expect(redoButton).not.toBeDisabled();
    });
  });

  describe('Button Callbacks', () => {
    it('calls onUndo when undo button is clicked', () => {
      const onUndo = vi.fn();
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} canUndo={true} onUndo={onUndo} />
        </TestWrapper>
      );

      fireEvent.click(screen.getByRole('button', { name: /undo/i }));
      expect(onUndo).toHaveBeenCalledTimes(1);
    });

    it('calls onRedo when redo button is clicked', () => {
      const onRedo = vi.fn();
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} canRedo={true} onRedo={onRedo} />
        </TestWrapper>
      );

      fireEvent.click(screen.getByRole('button', { name: /redo/i }));
      expect(onRedo).toHaveBeenCalledTimes(1);
    });

    it('calls onImport when import button is clicked', () => {
      const onImport = vi.fn();
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} onImport={onImport} />
        </TestWrapper>
      );

      fireEvent.click(screen.getByRole('button', { name: /import/i }));
      expect(onImport).toHaveBeenCalledTimes(1);
    });

    it('calls onExport when export button is clicked', () => {
      const onExport = vi.fn();
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} onExport={onExport} />
        </TestWrapper>
      );

      fireEvent.click(screen.getByRole('button', { name: /export/i }));
      expect(onExport).toHaveBeenCalledTimes(1);
    });

    it('calls onSettings when settings button is clicked', () => {
      const onSettings = vi.fn();
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} onSettings={onSettings} />
        </TestWrapper>
      );

      fireEvent.click(screen.getByRole('button', { name: /settings/i }));
      expect(onSettings).toHaveBeenCalledTimes(1);
    });

    it('calls onTest when test button is clicked', () => {
      const onTest = vi.fn();
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} onTest={onTest} />
        </TestWrapper>
      );

      fireEvent.click(screen.getByRole('button', { name: /test/i }));
      expect(onTest).toHaveBeenCalledTimes(1);
    });
  });

  describe('Accessibility', () => {
    it('all buttons are keyboard accessible', () => {
      render(
        <TestWrapper>
          <EditorToolbar {...defaultProps} canUndo={true} canRedo={true} />
        </TestWrapper>
      );

      const buttons = screen.getAllByRole('button');
      buttons.forEach((button) => {
        expect(button).not.toHaveAttribute('tabindex', '-1');
      });
    });
  });
});
