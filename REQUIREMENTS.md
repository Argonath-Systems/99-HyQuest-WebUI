# HyQuestUI Requirements & Progress

## Completed Features

### Core Editor
- [x] **Graph-based Quest Editor** (React Flow)
- [x] **Node Types**:
  - Quest Root
  - Stage
  - Objective
  - Condition
  - Dialog
  - Reward
  - Timer
  - Party
- [x] **Drag & Drop** Node Palette
- [x] **Undo/Redo** History Stack
- [x] **Minimap** & Controls
- [x] **Quest Metadata Editor**

### Node Configuration
- [x] **Dual View Mode**: Switch between User-Friendly Form and Raw JSON.
- [x] **Objective Node Form**:
  - Type selection (Gather, Kill, Reach, Interact, Interact Block).
  - **Dynamic Target Selection**: Fetches resource lists (Items, Mobs, Objects, Blocks) from API.
- [x] **Dialog Node Form**:
  - Speaker ID & Text.
  - **Dynamic Choices List**: Add/Remove choices in a form interface.
  - Maps choices to visual output ports on the node.
- [x] **Other Nodes**: Specific forms for Conditions, Rewards, Root, Timer, Party.

### Project Management
- [x] **Global Quest View**:
  - separate "World View" to see all quests in a grid.
  - Click to load quest.
- [x] **Quest Switching**:
  - Sidebar "Quest Collection" list.
  - Safe switching with "Unsaved Changes" protection.
- [x] **Example Loading**: Pre-loads tutorial, daily, dungeon, and event quest examples.

### API & Data
- [x] **Mock API**:
  - Simulates resource fetching (Items, Mobs, etc.).
  - Simulates Quest CRUD.
- [x] **Data Persistence**:
  - Local state management.
  - Export/Import to JSON.

## Improvements Tracking

### Recent Updates
1. **Interactive Dialog Editor**:
   - Replaced raw JSON text area with a dynamic list builder for Dialog Choices.
   - Updates `options` field in node config, which automatically renders output ports on the Dialog Node.

2. **Resource-Aware Objectives**:
   - Added `getResources` endpoint to API.
   - Objective node target field becomes a searchable dropdown based on selected type.
   - Supports: Items, Mobs, Objects, Blocks.

3. **Global View**:
   - implemented a visual portal to view all available quests.

## Future / Pending
- [ ] **Backend Integration**: Replace Mock API with real Java backend endpoints.
- [ ] **Validation**: Add node connection validation (e.g. no cycles, valid types).
- [ ] **Advanced Properties**: More granular config for complex conditions.
- [ ] **Testing Mode**: Implement the 'Test' button to simulate quest progression.
