# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added - NPC/Quest Designer Components (Phase 7)

- **Animation Configuration Panel** (`AnimationConfigPanel.tsx`):
  - Discover animations from model assets via REST API
  - Three tabs: Discovered Animations, Trigger Assignments, Sound Pairs
  - Drag-and-drop trigger assignment
  - Animation preview with play button
  - Sound pairing with volume and pitch controls
  - JSON export for server configuration
  - Specification: IMPL-PLAN-2026-Q1-NPC-QUEST-ANIMATION Phase 5

- **Schedule Visualization** (`ScheduleVisualization.tsx`):
  - 24-hour timeline visualization for NPC daily schedules
  - Activity blocks with color coding by type (work, rest, patrol, idle, social, vendor, quest)
  - Drag-and-drop activity repositioning
  - Click-to-edit activity details modal
  - Multi-day schedule comparison view
  - Hour grid with zoom controls
  - Specification: SF-NPC-039, IMPL-PLAN-2026-Q1-NPC-QUEST-ANIMATION Phase 7

- **Prerequisites Graph** (`PrerequisitesGraph.tsx`):
  - Interactive React Flow visualization for quest dependencies
  - Quest nodes with status indicators (locked, available, in_progress, complete, failed)
  - Directional edges with prerequisite types (required, optional, alternative)
  - Drag-and-drop node positioning
  - Click-to-connect for creating new dependencies
  - Right-click context menu for edge deletion
  - MiniMap and Controls for navigation
  - Auto-layout using topological sort
  - Legend for status colors and edge types
  - Specification: HLR-QUEST-028, IMPL-PLAN-2026-Q1-NPC-QUEST-ANIMATION Phase 7

- **Condition Builder** (`ConditionBuilder.tsx`):
  - Visual builder for complex quest/dialogue conditions
  - AND/OR/NOT logical operators with nesting
  - 16 condition types: quest_complete, quest_active, quest_available, has_item, item_count, player_level, has_stat, stat_value, has_permission, time_of_day, weather, in_region, near_location, has_title, reputation_level, guild_rank, custom
  - Drag-and-drop condition grouping
  - Inline parameter editing per condition type
  - Negation toggle for individual conditions and groups
  - Real-time JSON preview
  - Specification: SF-CONDITION-001, IMPL-PLAN-2026-Q1-NPC-QUEST-ANIMATION Phase 7

## [0.4.0] - 2026-01-30

### Added
- **Component Tests**: 49 new component tests using Vitest + React Testing Library
  - `EditorToolbar.test.tsx` - 16 tests for toolbar rendering, state, and callbacks
  - `ConditionBuilder.test.tsx` - 22 tests for condition builder UI and serialization
  - `NodePalette.test.tsx` - 11 tests for node palette categories and drag-drop
- **Lazy Loading**: React.lazy() for Editor page reducing initial bundle size
  - Initial bundle now 4.25KB (was 105KB)
  - Editor chunk loaded on demand (103KB)
  - Loading spinner displayed during lazy load
- **E2E Testing with Playwright**: Comprehensive browser-based tests
  - `e2e/editor.spec.ts` - 20+ tests for critical user flows
  - Tests: page loading, node palette, toolbar actions, node interactions
  - Playwright configuration with Chromium support
  - npm scripts: `test:e2e`, `test:e2e:ui`, `test:e2e:headed`
- **Backend Integration Tests**: API contract verification
  - `src/test/integration.test.ts` - Schema validation tests
  - Tests Auth, Quests, Resources, and Quest Lines APIs
  - Skipped by default (requires running backend)
  - Run with: `INTEGRATION=true npm test`

### Changed
- Router now uses Suspense boundary with loading fallback
- Total test count: 112 passing + 11 skipped (integration)
- Package version updated to 0.4.0

## [0.3.0] - 2026-01-30

### Added
- **Editor Refactoring**: Extracted hooks and components for better maintainability
  - `useQuestGraph.ts` - Graph state management, node/edge operations (~250 lines)
  - `useFileOperations.ts` - Import/export/new quest logic (~240 lines)
  - `EditorToolbar.tsx` - Extracted header toolbar component (~140 lines)
  - `src/hooks/index.ts` - Barrel export for all hooks
- **Advanced Condition Builder**: Complex condition expressions for condition nodes
  - `ConditionBuilder.tsx` - Interactive condition expression builder (~500 lines)
  - Nested condition groups with AND/OR operators
  - 11 condition types: level, item, quest_completed, quest_active, quest_failed, flag, reputation, stat, time, location, party_size
  - Comparison operators: ==, !=, >, <, >=, <=
  - Up to 3 levels of nesting depth
  - Human-readable condition string generator
  - Simple/Advanced mode toggle in condition node properties

### Changed
- NodePropertiesModal now supports advanced condition builder mode
- Condition node now has expanded type options (reputation, stat, party_size)
- Hooks barrel export for cleaner imports

## [0.2.0] - 2026-01-30

### Added
- **Testing Framework**: Vitest with 58 unit tests for utilities
  - `questValidation.test.ts` - 29 tests for quest graph validation (cycle detection, connection validation)
  - `questConverters.test.ts` - 29 tests for format conversion
- **Cycle Detection**: Graph cycle detection prevents infinite loops in quest progression
  - `detectCycles()` - DFS-based cycle detection with path reconstruction
  - Error messages include cycle path for easy debugging
- **Connection Validation**: Node connection rules enforcement
  - `validateConnections()` - Validates allowed source/target node types
  - Prevents invalid connections (e.g., incoming to questRoot, outgoing from terminal nodes)
- **Quest Format Converters**: Full implementation for import functionality
  - `convertCustomNPCsQuest()` - Converts CustomNPCs mod format
  - `convertBetterQuestingQuest()` - Converts BetterQuesting mod format
  - `autoConvertQuest()` - Auto-detects and converts external formats
- **Example Quests**: 5 new example quest templates
  - `timed_urgent_delivery.json` - Timer-based quest with failure path
  - `escort_merchant_caravan.json` - Multi-checkpoint escort mission
  - `reputation_champion_gondor.json` - Reputation-gated epic quest
  - `raid_moria_depths.json` - Party-based raid with boss encounters
  - `npc_dialog_innkeeper.json` - Complex dialog tree example
- **Code Splitting**: Vite manual chunks for optimized bundle loading
  - vendor-react (279KB), vendor-mantine (295KB), vendor-xyflow (175KB)

### Changed
- Package name changed from "the-kings-canvas" to "hyquest-webui"
- Package version updated to 0.2.0
- Updated README.md with comprehensive documentation
- Test configuration excludes test files from production build
- `validateQuest()` now returns errors for cycles and invalid connections

### Fixed
- BetterQuesting converter now properly handles nested `properties.betterquesting` structure
- BetterQuesting converter correctly maps `taskID` to objective types
- Removed unused `ValidationResult` import in test files

## [Unreleased]

### Added
- Quest Simulator for interactive quest flow testing
- Quest line graph editor with visual node connections
- Input/output ports on quest nodes for better visual representation
- Hierarchical quest organization with collapsible quest line sections
- Uncategorized quests section for better organization
- Comprehensive documentation (USAGE.md, API_INTEGRATION.md)
- Docker deployment support with multi-stage builds
- GitHub Actions CI/CD workflows
- Justfile for task automation

### Changed
- Improved quest hierarchy panel with expandable/collapsible sections
- Fixed zoom levels in quest line editor for better usability
- Quest titles now truncate with tooltips to prevent overflow

### Fixed
- Removed unsaved changes popup for seamless quest switching
- Fixed TypeScript type errors in simulator and graph editor
- Cleaned up unused code and imports
- Fixed ReactNode type mismatches

## [0.1.0] - 2026-01-25

### Added
- Initial release of HyQuestUI
- Visual quest designer with node-based editor
- Quest node types: questRoot, stage, objective, condition, reward
- JSON export/import functionality
- Example quest templates
- React + TypeScript + Vite setup
- Mantine UI component library integration
- ReactFlow for graph visualization

### Features
- Create and edit quests visually
- Export quests as JSON for Hytale mod integration
- Import existing quest JSON files
- Quest metadata management
- Node position persistence

---

## How to Update CHANGELOG

This project follows [Conventional Commits](https://www.conventionalcommits.org/) for automatic changelog generation.

### Manual Update

When making changes, update the `[Unreleased]` section:

```markdown
## [Unreleased]

### Added
- New feature description

### Changed
- Modified feature description

### Deprecated
- Soon-to-be removed feature

### Removed
- Removed feature description

### Fixed
- Bug fix description

### Security
- Security vulnerability fix
```

### Automated Generation

Use the provided script to generate changelog from git commits:

```bash
# Generate changelog from conventional commits
just changelog

# Or manually:
npm install -g conventional-changelog-cli
conventional-changelog -p angular -i CHANGELOG.md -s
```

### Commit Message Format

Follow this format for automatic changelog generation:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature (minor version bump)
- `fix`: Bug fix (patch version bump)
- `docs`: Documentation only
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `ci`: CI/CD changes
- `build`: Build system changes

**Examples:**

```bash
# Feature
git commit -m "feat: add quest validation system"
git commit -m "feat(editor): add undo/redo functionality"

# Bug fix
git commit -m "fix: correct edge connection logic"
git commit -m "fix(simulator): resolve state transition issue"

# Breaking change (major version bump)
git commit -m "feat!: redesign quest JSON schema

BREAKING CHANGE: Quest format changed from v1 to v2"
```

### Release Process

1. Update version in `package.json`
2. Run changelog generator: `just changelog`
3. Review and edit CHANGELOG.md
4. Commit: `git commit -m "chore: release v1.1.0"`
5. Tag: `git tag -a v1.1.0 -m "Release v1.1.0"`
6. Push: `git push --follow-tags`

---

## Version History

| Version | Date | Description |
|---------|------|-------------|
| 0.1.0 | 2026-01-25 | Initial release |

---

[Unreleased]: https://github.com/your-org/HyQuestUI/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/your-org/HyQuestUI/releases/tag/v0.1.0
