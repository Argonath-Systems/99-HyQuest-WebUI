# HyQuest WebUI

> **Visual Quest Designer for Hytale** - A browser-based node graph editor for creating quests

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](.)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](.)
[![React](https://img.shields.io/badge/React-19-61dafb)](.)
[![License](https://img.shields.io/badge/license-proprietary-red)](.)

## Overview

HyQuest WebUI is a **React + TypeScript** visual quest designer that provides an intuitive node-based graph editor for creating Hytale quests. It's part of the Argonath Systems project and integrates with the Quest Designer REST API (`07-tools-quest-designer`).

### Key Features

- 🎨 **Visual Node Editor** - Drag-and-drop quest design with ReactFlow
- 🔄 **15+ Node Types** - Quest roots, stages, objectives, dialogs, conditions, rewards, and more
- ⏪ **Undo/Redo** - Full history management with keyboard shortcuts (Ctrl+Z / Ctrl+Shift+Z)
- ✅ **Quest Validation** - Real-time validation with path analysis
- 🧪 **Quest Simulator** - Interactive quest flow testing
- 📁 **Import/Export** - JSON format compatible with Hytale mods
- 🌐 **Dual Deployment** - Works in public (mock) or private (server) mode
- 📱 **Responsive Design** - Mantine UI components with dark theme

## Quick Start

### Prerequisites

- Node.js >= 22.12.0
- npm >= 10.0.0

### Installation

```bash
# Clone the repository (if standalone)
git clone <repository-url>
cd 99-HyQuest-WebUI

# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:5173 in your browser.

### Default Login (Public Mode)

- **Username**: `admin`
- **Password**: `demo`

In public mode, any credentials are accepted.

## Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run test` | Run unit tests with Vitest |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run openapi:generate` | Regenerate API client from swagger.yaml |

## Deployment Modes

### Public Mode (Default)

Uses mock API for offline quest design. Perfect for:
- Quest prototyping without a server
- Learning the editor interface
- Sharing quest designs

```env
VITE_DEPLOYMENT_MODE=public
```

### Private Mode

Connects to a real Hytale server with the Quest Designer plugin.

```env
VITE_DEPLOYMENT_MODE=private
VITE_API_BASE_URL=http://your-server:19133/api/v1
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for full configuration details.

## Project Structure

```
src/
├── api/
│   ├── client.ts          # Unified API client (mock/real)
│   ├── mockApi.ts         # Mock API for public mode
│   └── generated/         # OpenAPI generated client
├── components/
│   └── GraphEditor/       # 15+ node components
├── config/
│   └── environment.ts     # Deployment configuration
├── hooks/
│   └── useHistoryState.ts # Undo/redo state management
├── pages/
│   ├── Editor.tsx         # Main quest editor
│   ├── Dashboard.tsx      # Quest listing
│   └── Login.tsx          # Authentication
├── types/
│   └── questLine.ts       # Quest line types
├── utils/
│   ├── questValidation.ts # Graph validation
│   └── questConverters.ts # Format converters
├── App.tsx                # Root component
└── main.tsx               # Entry point
```

## Node Types

| Node | Description | Icon |
|------|-------------|------|
| **Quest Root** | Entry point (required) | 🚀 |
| **Stage** | Major quest phase | 📋 |
| **Objective** | Task to complete (gather, kill, explore) | 🎯 |
| **Dialog** | NPC conversations with choices | 💬 |
| **Condition** | Branching logic | ⚡ |
| **Reward** | Quest completion rewards | 🎁 |
| **Timer** | Time-limited objectives | ⏱️ |
| **Location** | Geographic triggers | 📍 |
| **Combat** | Combat encounters | ⚔️ |
| **Reputation** | Faction reputation changes | ⭐ |
| **Quest Success** | Quest completion | ✅ |
| **Quest Failure** | Quest failure | ❌ |
| **Trigger** | Event triggers | 🔔 |
| **Check** | Condition checks | ✓ |
| **Comment** | Design notes | 💭 |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Z` | Undo |
| `Ctrl+Shift+Z` / `Ctrl+Y` | Redo |
| `Delete` | Delete selected nodes/edges |
| `Space + Drag` | Pan canvas |
| `Scroll` | Zoom in/out |

## API Integration

HyQuest WebUI communicates with the backend via REST API defined in `swagger.yaml` (OpenAPI 3.0).

### Regenerating API Client

After modifying `swagger.yaml`:

```bash
npm run openapi:generate
```

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/quests` | GET | List all quests |
| `/api/v1/quests` | POST | Create new quest |
| `/api/v1/quests/{id}` | GET | Get quest by ID |
| `/api/v1/quests/{id}` | PUT | Update quest |
| `/api/v1/quests/{id}` | DELETE | Delete quest |
| `/api/v1/registry/items` | GET | Get item registry |
| `/api/v1/registry/entities` | GET | Get entity registry |

## Technology Stack

| Category | Technology | Version |
|----------|------------|---------|
| Framework | React | 19.2.0 |
| Language | TypeScript | 5.9.3 |
| Build Tool | Vite | 7.2.4 |
| UI Library | Mantine | 8.3.13 |
| Graph Editor | ReactFlow (@xyflow/react) | 12.10.0 |
| HTTP Client | Axios | 1.13.2 |
| Routing | React Router DOM | 7.13.0 |
| Testing | Vitest | latest |
| Icons | Tabler Icons | 3.36.1 |

## Related Modules

| Module | Description |
|--------|-------------|
| `07-tools-quest-designer` | Backend REST API (Java servlets) |
| `05-framework-quest` | Quest framework (defines JSON schema) |
| `08-lib-hyquest-api-client` | Standalone TypeScript API client |

## Specifications

- **SF-QUEST-021**: Quest Designer Integration
- **SF-QUEST-021b**: In-Game Quest Designer (HyUI companion)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.

## License

Proprietary - Argonath Systems

---

*Part of the Argonath Systems project for Hytale*
