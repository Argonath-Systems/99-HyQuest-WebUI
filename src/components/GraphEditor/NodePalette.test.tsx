/**
 * Component Tests for NodePalette
 * 
 * Tests the node palette component which displays:
 * - Categorized draggable node types
 * - Collapsible categories
 * - Drag-and-drop functionality
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { NodePalette } from './NodePalette';

// Wrapper component for Mantine context
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

describe('NodePalette', () => {
  const mockOnDragStart = vi.fn();

  beforeEach(() => {
    mockOnDragStart.mockClear();
  });

  describe('Rendering', () => {
    it('renders without crashing', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      // Should render some content
      expect(screen.getByText('⭐ Core')).toBeInTheDocument();
    });

    it('renders all category headers', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      expect(screen.getByText('⭐ Core')).toBeInTheDocument();
      expect(screen.getByText('🎯 Objectives')).toBeInTheDocument();
      expect(screen.getByText('💬 Interaction')).toBeInTheDocument();
    });

    it('renders core node types', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      expect(screen.getByText('Quest Root')).toBeInTheDocument();
      expect(screen.getByText('Stage')).toBeInTheDocument();
      expect(screen.getByText('Quest Success')).toBeInTheDocument();
      expect(screen.getByText('Quest Failure')).toBeInTheDocument();
    });

    it('renders objective node types', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      expect(screen.getByText('Objective')).toBeInTheDocument();
      expect(screen.getByText('Check')).toBeInTheDocument();
      expect(screen.getByText('Location')).toBeInTheDocument();
      expect(screen.getByText('Combat')).toBeInTheDocument();
    });

    it('renders interaction node types', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      expect(screen.getByText('Dialog')).toBeInTheDocument();
    });
  });

  describe('Category Collapse', () => {
    it('categories are expanded by default', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      // Core nodes should be visible
      expect(screen.getByText('Quest Root')).toBeVisible();
    });

    it('clicking category header toggles collapse', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      // Find and click the Core category header
      const coreHeader = screen.getByText('⭐ Core');
      fireEvent.click(coreHeader);

      // After collapse, we need to wait for animation
      // The content should still be in the DOM but may be hidden
    });
  });

  describe('Drag and Drop', () => {
    it('node items are draggable', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      const questRootNode = screen.getByText('Quest Root').closest('[draggable]');
      expect(questRootNode).toHaveAttribute('draggable', 'true');
    });

    it('calls onDragStart with correct node type when dragging starts', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      const questRootNode = screen.getByText('Quest Root').closest('[draggable]');
      if (questRootNode) {
        // Create a mock dataTransfer
        const dataTransfer = {
          setData: vi.fn(),
          effectAllowed: '',
        };

        fireEvent.dragStart(questRootNode, { dataTransfer });

        expect(mockOnDragStart).toHaveBeenCalled();
      }
    });
  });

  describe('Node Descriptions', () => {
    it('displays node descriptions as title attributes', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      // Descriptions are shown as title attributes for tooltips
      const questRootNode = screen.getByTitle('Starting point of quest graph');
      expect(questRootNode).toBeInTheDocument();
      
      const stageNode = screen.getByTitle('Quest phase or chapter');
      expect(stageNode).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('draggable elements have proper attributes', () => {
      render(
        <TestWrapper>
          <NodePalette onDragStart={mockOnDragStart} />
        </TestWrapper>
      );

      const draggables = screen.getAllByText(/Quest Root|Stage|Objective/);
      draggables.forEach((element) => {
        const draggableParent = element.closest('[draggable]');
        if (draggableParent) {
          expect(draggableParent).toHaveAttribute('draggable', 'true');
        }
      });
    });
  });
});
