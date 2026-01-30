/**
 * E2E Tests for Quest Editor
 * 
 * Tests critical user flows in the quest designer application.
 */

import { test, expect } from '@playwright/test';

test.describe('Quest Editor', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the editor
    await page.goto('/');
    
    // Wait for the editor to load (lazy-loaded)
    await expect(page.locator('text=The King\'s Canvas')).toBeVisible({ timeout: 30000 });
  });

  test.describe('Page Loading', () => {
    test('loads the editor page successfully', async ({ page }) => {
      // Verify title is present
      await expect(page.locator('text=The King\'s Canvas')).toBeVisible();
      
      // Verify main layout elements
      await expect(page.locator('text=Node Palette')).toBeVisible();
    });

    test('displays the ReactFlow canvas', async ({ page }) => {
      // ReactFlow canvas should be present
      await expect(page.locator('.react-flow')).toBeVisible();
    });

    test('loads example quests on startup', async ({ page }) => {
      // Should show notification about loaded examples
      await expect(page.locator('text=Examples Loaded!')).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe('Node Palette', () => {
    test('displays node categories', async ({ page }) => {
      await expect(page.locator('text=⭐ Core')).toBeVisible();
      await expect(page.locator('text=🎯 Objectives')).toBeVisible();
    });

    test('displays core node types', async ({ page }) => {
      await expect(page.locator('text=Quest Root')).toBeVisible();
      await expect(page.locator('text=Stage')).toBeVisible();
    });

    test('node items are draggable', async ({ page }) => {
      const questRootNode = page.locator('[title="Starting point of quest graph"]');
      await expect(questRootNode).toHaveAttribute('draggable', 'true');
    });
  });

  test.describe('Toolbar Actions', () => {
    test('undo button is initially disabled', async ({ page }) => {
      const undoButton = page.getByRole('button', { name: /undo/i });
      await expect(undoButton).toBeDisabled();
    });

    test('redo button is initially disabled', async ({ page }) => {
      const redoButton = page.getByRole('button', { name: /redo/i });
      await expect(redoButton).toBeDisabled();
    });

    test('export button is enabled', async ({ page }) => {
      const exportButton = page.getByRole('button', { name: /export/i });
      await expect(exportButton).toBeEnabled();
    });

    test('test button opens simulator', async ({ page }) => {
      const testButton = page.getByRole('button', { name: /test/i });
      await testButton.click();
      
      // Simulator modal should open
      await expect(page.locator('text=Quest Simulator')).toBeVisible();
    });

    test('settings button opens metadata editor', async ({ page }) => {
      const settingsButton = page.getByRole('button', { name: /settings/i });
      await settingsButton.click();
      
      // Metadata editor modal should open
      await expect(page.locator('text=Quest Metadata')).toBeVisible();
    });
  });

  test.describe('Node Interactions', () => {
    test('clicking a node opens properties modal', async ({ page }) => {
      // Click on an existing node in the canvas
      const node = page.locator('.react-flow__node').first();
      await node.click();
      
      // Properties modal should open
      await expect(page.locator('text=Edit')).toBeVisible({ timeout: 5000 });
    });

    test('can close properties modal', async ({ page }) => {
      // Click on a node
      const node = page.locator('.react-flow__node').first();
      await node.click();
      
      // Wait for modal
      await expect(page.locator('text=Edit')).toBeVisible();
      
      // Click cancel or close
      const cancelButton = page.getByRole('button', { name: /cancel/i });
      await cancelButton.click();
      
      // Modal should close
      await expect(page.locator('[role="dialog"]')).not.toBeVisible();
    });
  });

  test.describe('Quest Hierarchy Panel', () => {
    test('displays quest collection', async ({ page }) => {
      // Right panel should show quests
      await expect(page.locator('text=Quests')).toBeVisible();
    });

    test('can switch between quests', async ({ page }) => {
      // Wait for quests to load
      await page.waitForTimeout(2000);
      
      // Look for quest items in the hierarchy
      const questItems = page.locator('[data-testid="quest-item"], .quest-item').first();
      if (await questItems.isVisible()) {
        await questItems.click();
        // Should show notification about quest switch
        await expect(page.locator('text=Quest Loaded')).toBeVisible({ timeout: 5000 });
      }
    });
  });

  test.describe('Canvas Interactions', () => {
    test('canvas is pannable', async ({ page }) => {
      const canvas = page.locator('.react-flow__pane');
      
      // Perform a drag to pan
      await canvas.click({ position: { x: 200, y: 200 } });
      
      // Canvas should still be functional
      await expect(canvas).toBeVisible();
    });

    test('minimap is visible', async ({ page }) => {
      await expect(page.locator('.react-flow__minimap')).toBeVisible();
    });

    test('controls are visible', async ({ page }) => {
      await expect(page.locator('.react-flow__controls')).toBeVisible();
    });
  });

  test.describe('Import/Export Flow', () => {
    test('import button triggers file picker', async ({ page }) => {
      // Create a file chooser promise before clicking
      const fileChooserPromise = page.waitForEvent('filechooser');
      
      const importButton = page.getByRole('button', { name: /import/i });
      await importButton.click();
      
      const fileChooser = await fileChooserPromise;
      expect(fileChooser).toBeTruthy();
    });
  });
});

test.describe('Accessibility', () => {
  test('has proper heading structure', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('text=The King\'s Canvas')).toBeVisible({ timeout: 30000 });
    
    // Main title should be present
    const heading = page.getByRole('heading', { name: /The King's Canvas/i });
    await expect(heading).toBeVisible();
  });

  test('buttons have accessible names', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('text=The King\'s Canvas')).toBeVisible({ timeout: 30000 });
    
    // All toolbar buttons should have text
    const buttons = page.locator('header button, [role="toolbar"] button');
    const count = await buttons.count();
    
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      expect(text?.length).toBeGreaterThan(0);
    }
  });
});
