# HyQuestUI Usage Guide

## Table of Contents
- [Quick Start](#quick-start)
- [Quest Designer Interface](#quest-designer-interface)
- [Quest Structure](#quest-structure)
- [Node Types](#node-types)
- [Quest Lines](#quest-lines)
- [Quest Simulation](#quest-simulation)
- [Export & Import](#export--import)
- [Keyboard Shortcuts](#keyboard-shortcuts)

---

## Quick Start

### Creating Your First Quest

1. **Launch HyQuestUI**
   ```bash
   npm run dev
   ```
   Navigate to `http://localhost:5173`

2. **Create a New Quest**
   - Click "New Quest" in the toolbar
   - Enter quest title and metadata
   - Start adding nodes to the canvas

3. **Add Node Types**
   - Drag from the node palette or right-click canvas
   - Available types: `questRoot`, `stage`, `objective`, `reward`, `condition`

4. **Connect Nodes**
   - Click and drag from output ports to input ports
   - Each connection represents quest flow

5. **Test Your Quest**
   - Click the "Test" button
   - Use the Quest Simulator to step through your quest

6. **Export**
   - Click "Export" to download your quest as JSON
   - Import into your Hytale mod

---

## Quest Designer Interface

### Main Canvas
The central workspace where you design quest flows using a node-based graph editor.

- **Pan**: Middle mouse drag or Space + Left mouse drag
- **Zoom**: Mouse wheel or pinch gesture
- **Select**: Left click on nodes or edges
- **Multi-select**: Ctrl/Cmd + Left click
- **Delete**: Select nodes/edges and press Delete

### Left Sidebar: Node Palette
Quick access to all available node types:
- **Quest Root**: Starting point (required)
- **Stage**: Major quest phases
- **Objective**: Tasks players must complete
- **Condition**: Branching logic
- **Reward**: Quest completion rewards

### Right Sidebar: Quest Hierarchy
Organize quests into collections and quest lines:
- **Quest Lines**: Expandable groups of related quests
- **Uncategorized**: Standalone quests
- **Quick Navigation**: Click any quest to load it

### Top Toolbar
- **New Quest**: Create blank quest
- **Save**: Persist changes (local storage)
- **Export**: Download as JSON
- **Import**: Load JSON quest files
- **Test**: Launch quest simulator
- **Undo/Redo**: Navigate edit history
- **Settings**: Configure editor preferences

---

## Quest Structure

### JSON Format
```json
{
  "id": "tutorial_first_steps",
  "title": "First Steps in Middle-earth",
  "metadata": {
    "level": 1,
    "category": "tutorial",
    "requiredQuestId": null
  },
  "nodes": [
    {
      "id": "root_1",
      "type": "questRoot",
      "position": { "x": 100, "y": 100 },
      "data": {
        "label": "Quest Start",
        "config": {
          "autoAccept": true,
          "startConditions": []
        }
      }
    },
    {
      "id": "stage_1",
      "type": "stage",
      "position": { "x": 300, "y": 100 },
      "data": {
        "label": "Meet the Innkeeper",
        "config": {
          "description": "Find the innkeeper in Bree",
          "objectives": ["talk_to_innkeeper"]
        }
      }
    }
  ],
  "edges": [
    {
      "id": "e1",
      "source": "root_1",
      "target": "stage_1",
      "label": "Begin"
    }
  ]
}
```

---

## Node Types

### 1. Quest Root (`questRoot`)
**Purpose**: Entry point for the quest. Every quest must have exactly one root node.

**Configuration**:
```json
{
  "autoAccept": true,
  "shareWith": "party",
  "startConditions": [
    {
      "type": "level",
      "value": 10,
      "operator": ">="
    },
    {
      "type": "questCompleted",
      "value": "prerequisite_quest_id"
    }
  ]
}
```

**Fields**:
- `autoAccept`: Auto-accept when conditions met
- `shareWith`: `"solo"`, `"party"`, `"raid"`
- `startConditions`: Array of requirement checks

---

### 2. Stage (`stage`)
**Purpose**: Major quest phases that group related objectives.

**Configuration**:
```json
{
  "description": "Investigate the ruins",
  "objectives": ["obj_1", "obj_2"],
  "completionType": "all",
  "optional": false
}
```

**Fields**:
- `completionType`: `"all"` (must complete all objectives) or `"any"` (complete one)
- `optional`: If true, stage can be skipped

---

### 3. Objective (`objective`)
**Purpose**: Specific tasks players must complete.

**Configuration**:
```json
{
  "type": "kill",
  "target": "orc_warrior",
  "count": 10,
  "location": {
    "zone": "ithilien",
    "radius": 100
  },
  "tracker": {
    "showInUI": true,
    "updateEvent": "entity_death"
  }
}
```

**Objective Types**:
- **kill**: Eliminate entities
- **collect**: Gather items
- **interact**: Use objects
- **explore**: Discover locations
- **escort**: Protect NPCs
- **dialogue**: Talk to NPCs
- **craft**: Create items
- **emote**: Perform actions

---

### 4. Condition (`condition`)
**Purpose**: Branching logic based on player state or choices.

**Configuration**:
```json
{
  "conditionType": "choice",
  "choices": [
    {
      "text": "Help the merchant",
      "nextNode": "stage_2a"
    },
    {
      "text": "Ignore the merchant",
      "nextNode": "stage_2b"
    }
  ]
}
```

**Condition Types**:
- `choice`: Player dialogue selection
- `check`: Stat/item evaluation
- `random`: Random branching (weighted)
- `reputation`: Faction standing

---

### 5. Reward (`reward`)
**Purpose**: Grant rewards upon quest completion.

**Configuration**:
```json
{
  "experience": 1000,
  "currency": {
    "gold": 50,
    "reputation_gondor": 100
  },
  "items": [
    {
      "id": "iron_sword",
      "quantity": 1,
      "quality": "uncommon"
    }
  ],
  "choices": [
    { "id": "helmet_option", "item": "leather_helmet" },
    { "id": "boots_option", "item": "leather_boots" }
  ]
}
```

---

## Quest Lines

Quest Lines group related quests into narrative arcs.

### Creating a Quest Line
1. Click "New Quest Line" in the hierarchy panel
2. Enter title and metadata
3. Add quests by dragging them into the quest line
4. Define dependencies between quests

### Quest Line Graph Editor
- Click any quest line to open the graph view
- Shows all quests in the line with dependency connections
- Visualize quest progression paths
- Edit quest order and branching

### Quest Line Configuration
```json
{
  "id": "gondor_storyline",
  "title": "The Siege of Minas Tirith",
  "description": "Aid Gondor in its darkest hour",
  "quests": [
    {
      "questId": "quest_1",
      "requiredPrevious": []
    },
    {
      "questId": "quest_2",
      "requiredPrevious": ["quest_1"]
    },
    {
      "questId": "quest_3",
      "requiredPrevious": ["quest_1", "quest_2"]
    }
  ]
}
```

---

## Quest Simulation

The Quest Simulator lets you test quest flows interactively without deploying to the server.

### Starting a Simulation
1. Click "Test" button in toolbar
2. Simulator modal opens with quest flow
3. Click "Start Simulation" to begin at quest root

### Simulation Features
- **Current Node Display**: Shows active node with configuration
- **Next Options**: Lists all possible progression paths
- **History Timeline**: Visual record of nodes visited
- **Status Badges**: Tracks visited and completed nodes
- **Edge Labels**: Shows choice text or transition conditions

### Simulation Controls
- **Next Node Buttons**: Click to progress through quest flow
- **Reset**: Return to quest root
- **Close**: Exit simulator

### Use Cases
- Verify all quest paths are reachable
- Test branching logic
- Ensure no dead-ends exist
- Validate quest difficulty pacing

---

## Export & Import

### Export Quest
```bash
# Click Export button
# Saves: quest_<id>_<timestamp>.json
```

**Use Cases**:
- Backup quest designs
- Share with team members
- Import into Hytale mod
- Version control

### Import Quest
```bash
# Click Import button
# Select JSON file
# Quest loads into editor
```

**Supported Formats**:
- HyQuestUI native JSON
- Legacy quest formats (auto-migrated)

### Batch Export
```bash
# Export all quests in collection
# Creates ZIP archive with all JSON files
```

---

## Keyboard Shortcuts

### General
- `Ctrl/Cmd + Z`: Undo
- `Ctrl/Cmd + Y`: Redo
- `Ctrl/Cmd + S`: Save quest
- `Ctrl/Cmd + N`: New quest
- `Delete`: Delete selected nodes/edges

### Navigation
- `Space + Drag`: Pan canvas
- `Ctrl/Cmd + Scroll`: Zoom
- `F`: Fit all nodes in view
- `Ctrl/Cmd + A`: Select all nodes

### Node Editing
- `Ctrl/Cmd + D`: Duplicate selected nodes
- `Ctrl/Cmd + G`: Group selected nodes
- `Escape`: Cancel current action

### Testing
- `Ctrl/Cmd + T`: Open simulator
- `Enter`: Progress to next node (in simulator)
- `R`: Reset simulation

---

## Best Practices

### Quest Design
1. **Always start with a Quest Root**: Required for quest initialization
2. **Use clear node labels**: Makes debugging easier
3. **Test all branches**: Use simulator to verify every path
4. **Keep objective counts reasonable**: 3-5 objectives per stage
5. **Add descriptive metadata**: Include level, category, prerequisites

### Performance
1. **Limit node count**: Max 50-75 nodes per quest for readability
2. **Use quest lines for long narratives**: Split into multiple quests
3. **Optimize edge connections**: Avoid crossing lines when possible

### Collaboration
1. **Use consistent naming**: `zone_action_target` (e.g., `bree_talk_innkeeper`)
2. **Document complex conditions**: Add notes in node descriptions
3. **Version control JSON**: Commit exported files to Git
4. **Review before importing**: Validate JSON structure

---

## Troubleshooting

### Quest won't validate
- Check for missing Quest Root node
- Ensure all nodes have outgoing edges (except terminal rewards)
- Verify edge connections are valid

### Simulator shows "No valid next steps"
- Check edge labels match condition outputs
- Verify target nodes exist
- Ensure nodes have proper data configuration

### Export fails
- Check console for JSON serialization errors
- Verify all fields have valid values
- Remove circular references

### Import rejected
- Validate JSON syntax with linter
- Check schema version compatibility
- Ensure required fields present

---

## Advanced Topics

### Custom Node Types
Create custom node renderers by extending the base node component:

```typescript
import { NodeProps } from '@xyflow/react';

export function CustomNode({ data }: NodeProps) {
  return (
    <div className="custom-node">
      <h3>{data.label}</h3>
      {/* Custom rendering */}
    </div>
  );
}

// Register in nodeTypes
const nodeTypes = {
  custom: CustomNode,
};
```

### Validation Rules
Define custom validation logic:

```typescript
export function validateQuest(quest: Quest): ValidationResult {
  const errors = [];
  
  if (!quest.nodes.some(n => n.type === 'questRoot')) {
    errors.push('Missing Quest Root node');
  }
  
  // Additional checks...
  
  return { valid: errors.length === 0, errors };
}
```

### Integration with External Tools
Export quest data for use in other systems:

```typescript
// Export to Google Sheets
const csvData = convertQuestToCSV(quest);

// Export to PlantUML
const umlDiagram = generateQuestUML(quest);

// Export to Twine story format
const twineData = convertToTwine(quest);
```

---

For more information, see:
- [API Integration Guide](./API_INTEGRATION.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Contributing Guide](./CONTRIBUTING.md)
