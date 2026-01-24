# HyQuestUI - Hytale Quest Designer

> [!NOTE]
> This repository contains the **Frontend** application for the Hytale Quest Designer.
> It communicates with the Hytale Server via a REST/WebSocket API defined in `swagger.yaml`.

## Specification

### 1. Overview
HyQuestUI is a node-based visual scripting editor for creating Hytale quests. It is designed to be embedded within the Hytale client (via WebView) or run in a browser connected to a local Hytale server.

### 2. Core Features (L1)
*   **Visual Graph Editor**: Drag-and-drop nodes for Stages, Objectives, and Rewards.
*   **Live Validation**: Real-time checking against the Hytale game registry.
*   **Hot-Reload**: Instant updates in the game engine upon save.

### 3. Functional Requirements (L2)

#### 3.1 Graph Nodes
| Node Type | Color | Inputs | Outputs | Data |
|---|---|---|---|---|
| **Quest Root** | Green | - | Start | Title, ID, Cooldown |
| **Stage** | Blue | Start | Complete | Description |
| **Objective** | Cyan | Dependency | Fulfillment | Type (Kill, Gather), Target |
| **Reward** | Gold | Trigger | - | Item, XP, Currency |
| **Condition** | Orange | In | True/False | Requirement (Level, Item) |

#### 3.2 Property Editors
Information panel changes based on selection:
*   **Item Picker**: Searchable grid of registered Hytale items.
*   **Entity Picker**: List of registered mobs/NPCs.
*   **Dialog Editor**: Text editor for NPC conversations.

### 4. Technical Architecture

#### 4.1 Technology Stack
*   **Framework**: React 18+
*   **Build Tool**: Vite
*   **Graph Library**: React Flow
*   **Styling**: TailwindCSS
*   **API Client**: Generated from `swagger.yaml`

#### 4.2 Data Flow
1.  **Load**: UI fetches `GET /api/quests` to list available files.
2.  **Edit**: User modifies the graph.
3.  **Registry**: UI fetches `GET /api/registry/items` to populate pickers.
4.  **Save**: UI posts `PUT /api/quests/{id}`.
5.  **Sync**: Backend validates and hot-reloads the quest.

