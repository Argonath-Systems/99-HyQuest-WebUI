# Implementation Plan: 99-HyQuest-WebUI

**Module**: `99-HyQuest-WebUI`  
**Generated**: 2026-01-30  
**Architect**: HytaleArchitect  
**Specification Coverage**: SF-QUEST-021, SF-QUEST-021b (indirect)

---

## Executive Summary

`99-HyQuest-WebUI` is a **React + TypeScript** visual quest designer frontend that provides a browser-based node graph editor for creating Hytale quests. The module is well-implemented with approximately **101 TypeScript files**, a comprehensive OpenAPI 3.0 client generated from `swagger.yaml`, and support for dual-mode deployment (public mock API / private server integration). The codebase is **build-passing** (npm run build ✅), **lint-passing** (ESLint ✅), and follows modern React patterns. Key refactoring needs include: implementing real quest format converters (currently stubs), adding comprehensive test coverage (0% currently), code-splitting for bundle optimization, and completing real API integration testing.

**Current State**: ✅ ~85% Complete  
**Build Status**: ✅ BUILD SUCCESS (3m 36s)  
**Lint Status**: ✅ NO ERRORS  
**Test Status**: ⚠️ NO TESTS (placeholder script)

---

## Critical Issues Found

### Violations (MUST FIX)

| ID | Location | Type | Description | Severity |
|----|----------|------|-------------|----------|
| V-001 | `src/utils/questConverters.ts:5-14` | Stub Implementation | `convertCustomNPCsQuest()` returns empty arrays with TODO comment | 🟡 MEDIUM |
| V-002 | `src/utils/questConverters.ts:16-23` | Stub Implementation | `convertBetterQuestingQuest()` returns empty arrays with TODO comment | 🟡 MEDIUM |
| V-003 | `package.json:10` | Missing Tests | Test script is `echo "No tests configured yet" && exit 0` | 🔴 CRITICAL |
| V-004 | `vite.config.ts` | Bundle Size Warning | Single chunk 883KB exceeds 500KB limit | 🟡 MEDIUM |

### Technical Debt

| ID | Location | Type | Description | Priority |
|----|----------|------|-------------|----------|
| TD-001 | `src/api/mockApi.ts` | Mock Limitation | Mock API data lost on page refresh | 🟢 LOW |
| TD-002 | `src/pages/Editor.tsx` | File Size | 814 lines - consider extracting hooks/components | 🟡 MEDIUM |
| TD-003 | `package.json` | Package Name Mismatch | Name is "the-kings-canvas" not "hyquest-webui" | 🟢 LOW |
| TD-004 | `README.md` | Empty File | No documentation | 🟡 MEDIUM |
| TD-005 | `examples/` | Limited Examples | Only 4 example quests (9 referenced in code) | 🟡 MEDIUM |

### TODO/FIXME/STUB Inventory

| Location | Type | Description | Action Required |
|----------|------|-------------|-----------------|
| `questConverters.ts:6` | TODO | `// TODO: map fields` for CustomNPCs | Implement conversion logic |
| `questConverters.ts:18` | TODO | `// TODO: map fields` for BetterQuesting | Implement conversion logic |

---

## Requirements Traceability

### Specification Coverage

| Spec ID | Requirement | Status | Implementation Location | Notes |
|---------|-------------|--------|-------------------------|-------|
| SF-QUEST-021 | Visual Quest Designer | ✅ | `src/pages/Editor.tsx` | Full ReactFlow implementation |
| SF-QUEST-021 | Node-based Editor | ✅ | `src/components/GraphEditor/` | 15+ node types |
| SF-QUEST-021 | REST API Client | ✅ | `src/api/generated/` | OpenAPI 3.0 generated |
| SF-QUEST-021 | Quest JSON Export | ✅ | `src/pages/Editor.tsx` | FileMenu export |
| SF-QUEST-021 | Quest JSON Import | ✅ | `src/pages/Editor.tsx` | FileMenu import |
| SF-QUEST-021 | Quest Validation | ✅ | `src/utils/questValidation.ts` | BFS path validation |
| SF-QUEST-021 | Mock API Mode | ✅ | `src/api/mockApi.ts` | Public deployment mode |
| SF-QUEST-021 | Server Auth | ✅ | `src/api/client.ts` | Bearer token, interceptors |
| SF-QUEST-021 | Undo/Redo | ✅ | `src/hooks/useHistoryState.ts` | Keyboard shortcuts |
| SF-QUEST-021 | Quest Simulator | ✅ | `src/components/GraphEditor/QuestSimulator.tsx` | Interactive testing |
| SF-QUEST-021 | Quest Lines | ✅ | `src/types/questLine.ts` | Hierarchical organization |
| SF-QUEST-021 | Dual Deployment Mode | ✅ | `src/config/environment.ts` | Public/Private switching |

### Orphan Implementations (No Specification)

| Location | Description | Proposed Action |
|----------|-------------|-----------------|
| `src/utils/questConverters.ts` | CustomNPCs/BetterQuesting importers | CREATE SPEC: Quest Format Migration |
| `src/components/GraphEditor/GlobalQuestView.tsx` | Grid view of all quests | DOCUMENT in README |
| `examples/*.json` | Sample quest templates | DOCUMENT as onboarding material |

### Missing Implementations (Spec Not Implemented)

| Spec ID | Requirement | Gap Description | Priority |
|---------|-------------|-----------------|----------|
| SF-QUEST-021 | Backend Integration | Real server integration untested | 🟡 MEDIUM |
| SF-QUEST-021 | Connection Validation | "Add node connection validation (e.g. no cycles)" per REQUIREMENTS.md | 🟡 MEDIUM |
| SF-QUEST-021 | Advanced Properties | "More granular config for complex conditions" per REQUIREMENTS.md | 🟢 LOW |
| SF-QUEST-021 | Test Mode Execution | "Implement the 'Test' button to simulate" - partially complete | 🟢 LOW |

---

## Accessor v2.0.0 Migration

### Required Changes

**N/A** - This is a TypeScript/React frontend module with no direct Java dependencies. The module communicates with Java backends via REST API defined in `swagger.yaml`.

### Breaking Change Impact

The frontend is **not affected** by Java accessor changes. However, if the backend API schema changes in `07-tools-quest-designer`, the OpenAPI client must be regenerated:

```bash
just generate-api
# or
npm run openapi:generate
```

---

## HyUI Integration (if applicable)

**N/A** - This module uses **React + Mantine UI**, not HyUI. HyUI is for in-game UI.

The companion in-game quest designer (`07-tools-quest-designer` HyUI mode per SF-QUEST-021b) will use HyUI for in-game overlays. This WebUI module complements it for browser-based design.

### Related HyUI Module

| Module | Integration Point | Status |
|--------|-------------------|--------|
| `07-tools-quest-designer` (HyUI) | Shares REST API backend | ⏳ HyUI version pending |

---

## Hytale SDK Integration (if applicable)

**N/A** - This is a pure frontend module. SDK integration is handled by the backend (`07-tools-quest-designer` servlet API).

---

## Implementation Phases

### Phase 1: Critical Fixes [2 days]

| Task ID | Description | Files | Effort | Dependencies |
|---------|-------------|-------|--------|--------------|
| P1-001 | Write comprehensive README.md | `README.md` | 0.5 days | None |
| P1-002 | Implement quest format converters | `questConverters.ts` | 1 day | None |
| P1-003 | Add missing example quest files | `examples/` | 0.5 days | None |
| P1-004 | Fix package.json name | `package.json` | 0.1 days | None |

### Phase 2: Code Quality [3 days]

| Task ID | Description | Files | Effort | Dependencies |
|---------|-------------|-------|--------|--------------|
| P2-001 | Add Vitest test framework | `package.json`, `vitest.config.ts` | 0.5 days | None |
| P2-002 | Write unit tests for utilities | `src/utils/*.test.ts` | 1 day | P2-001 |
| P2-003 | Write component tests | `src/components/**/*.test.tsx` | 1 day | P2-001 |
| P2-004 | Add code coverage reporting | `vitest.config.ts` | 0.5 days | P2-001 |

### Phase 3: Bundle Optimization [1 day]

| Task ID | Description | Files | Effort | Dependencies |
|---------|-------------|-------|--------|--------------|
| P3-001 | Configure manual chunks for code-splitting | `vite.config.ts` | 0.5 days | None |
| P3-002 | Lazy-load heavy components (ReactFlow) | `src/pages/Editor.tsx` | 0.5 days | P3-001 |

### Phase 4: Feature Completion [2 days]

| Task ID | Description | Files | Effort | Dependencies |
|---------|-------------|-------|--------|--------------|
| P4-001 | Add cycle detection validation | `questValidation.ts` | 0.5 days | None |
| P4-002 | Extract Editor.tsx into smaller modules | `src/pages/Editor.tsx` | 1 day | None |
| P4-003 | Add E2E tests with Playwright | `e2e/` | 0.5 days | P2-001 |

### Phase 5: Integration Testing [1 day]

| Task ID | Description | Files | Effort | Dependencies |
|---------|-------------|-------|--------|--------------|
| P5-001 | Test against real backend | N/A | 0.5 days | `07-tools-quest-designer` running |
| P5-002 | Verify API contract compliance | `swagger.yaml` | 0.5 days | P5-001 |

---

## Estimated Timeline

| Phase | Duration | Start Condition |
|-------|----------|-----------------|
| Phase 1: Critical Fixes | 2 days | Immediate |
| Phase 2: Code Quality | 3 days | After Phase 1 |
| Phase 3: Bundle Optimization | 1 day | Parallel with Phase 2 |
| Phase 4: Feature Completion | 2 days | After Phase 2 |
| Phase 5: Integration Testing | 1 day | After Phase 4 + backend ready |
| **Total** | **~9 days** | - |

---

## Dependencies & Blockers

### Upstream Dependencies

| Dependency | Module | Status | Impact |
|------------|--------|--------|--------|
| REST API Backend | `07-tools-quest-designer` | ✅ BUILD SUCCESS | Required for private mode |
| API Schema | `swagger.yaml` | ✅ Defined | Must stay in sync |
| Quest Framework | `05-framework-quest` | ✅ COMPLETE | Defines quest JSON schema |

### Downstream Impact

| Dependent | Impact Description |
|-----------|-------------------|
| `07-tools-quest-designer` (Maven) | Frontend assets bundled into JAR for serving |
| End Users | Quest JSON files exported for mod integration |

### External Blockers

| Blocker | Description | Mitigation |
|---------|-------------|------------|
| Hytale Server | Required for real-world testing | Use public (mock) mode |
| Node.js >= 22 | Required for ESLint 9 | Already documented in CONTRIBUTING.md |

---

## Validation Criteria

### Build Validation
- [x] `npm run build` succeeds with zero errors
- [x] `npm run lint` passes all ESLint rules
- [ ] `npm run test` passes all unit tests (NOT YET IMPLEMENTED)
- [x] No TypeScript errors in production build

### Architecture Validation
- [x] React 19 + TypeScript 5.9 stack
- [x] Mantine 8 component library for UI
- [x] ReactFlow 12 for node graph editing
- [x] OpenAPI 3.0 generated client
- [x] Dual-mode deployment (public/private)
- [x] Environment-based configuration

### Specification Validation
- [x] All SF-QUEST-021 core requirements implemented
- [x] Quest JSON import/export working
- [x] Undo/redo with keyboard shortcuts
- [ ] Quest format converters functional (STUB)
- [ ] Full test coverage (0% currently)

---

## Technology Stack Summary

| Category | Technology | Version |
|----------|------------|---------|
| Framework | React | 19.2.0 |
| Language | TypeScript | 5.9.3 |
| Build Tool | Vite | 7.2.4 |
| UI Library | Mantine | 8.3.13 |
| Graph Editor | ReactFlow (@xyflow/react) | 12.10.0 |
| HTTP Client | Axios | 1.13.2 |
| Routing | React Router DOM | 7.13.0 |
| Icons | Tabler Icons | 3.36.1 |
| API Gen | OpenAPI Generator | 2.28.0 |

---

## File Structure Overview

```
99-HyQuest-WebUI/
├── src/
│   ├── api/
│   │   ├── client.ts              # Unified API client (mock/real)
│   │   ├── mockApi.ts             # Mock API for public mode
│   │   └── generated/             # OpenAPI generated client
│   ├── components/
│   │   ├── GraphEditor/           # 26 node components + utilities
│   │   └── QuestMetadataEditor.tsx
│   ├── config/
│   │   └── environment.ts         # Deployment mode config
│   ├── hooks/
│   │   └── useHistoryState.ts     # Undo/redo hook
│   ├── pages/
│   │   ├── Editor.tsx             # Main quest editor (814 lines)
│   │   ├── Dashboard.tsx          # Quest listing page
│   │   ├── Login.tsx              # Authentication page
│   │   └── NotFound.tsx           # 404 page
│   ├── router/
│   │   └── index.tsx              # Route definitions
│   ├── theme/
│   │   └── theme.ts               # Mantine theme customization
│   ├── types/
│   │   └── questLine.ts           # Quest line types
│   ├── utils/
│   │   ├── questConverters.ts     # Format converters (STUB)
│   │   └── questValidation.ts     # Quest graph validation
│   ├── App.tsx                    # Root component
│   └── main.tsx                   # Entry point
├── examples/                       # Sample quest JSON files
├── public/                         # Static assets
├── swagger.yaml                    # OpenAPI 3.0 specification
├── package.json                    # Dependencies & scripts
├── vite.config.ts                  # Vite configuration
├── tsconfig.json                   # TypeScript config
└── justfile                        # Task automation (284 lines)
```

---

## Node Types Implemented

| Node Type | Component | Description |
|-----------|-----------|-------------|
| `questRoot` | `QuestRootNode.tsx` | Quest entry point (required) |
| `stage` | `StageNode.tsx` | Major quest phase |
| `objective` | `ObjectiveNode.tsx` | Task to complete |
| `reward` | `RewardNode.tsx` | Quest completion reward |
| `condition` | `ConditionNode.tsx` | Branching logic |
| `trigger` | `TriggerNode.tsx` | Event triggers |
| `dialog` | `DialogNode.tsx` | NPC conversations |
| `comment` | `CommentNode.tsx` | Design notes |
| `questSuccess` | `QuestSuccessNode.tsx` | Quest completion |
| `questFailure` | `QuestFailureNode.tsx` | Quest failure |
| `reputation` | `ReputationNode.tsx` | Faction reputation |
| `timer` | `TimerNode.tsx` | Time-limited objectives |
| `location` | `LocationNode.tsx` | Geographic triggers |
| `combat` | `CombatNode.tsx` | Combat encounters |
| `check` | `CheckNode.tsx` | Condition checks |

---

## HytaleModder Handoff Prompt

```
## Task: Complete 99-HyQuest-WebUI Implementation

### Context
The HyQuest WebUI is a React/TypeScript quest designer frontend. It builds successfully
but has incomplete areas requiring attention.

### Priority Actions

1. **Implement Quest Converters** (P1-002)
   - File: `src/utils/questConverters.ts`
   - Implement `convertCustomNPCsQuest()` to parse CustomNPCs JSON format
   - Implement `convertBetterQuestingQuest()` to parse BetterQuesting format
   - Reference external mod documentation for format specs

2. **Add Test Framework** (P2-001 through P2-004)
   - Install Vitest: `npm install -D vitest @testing-library/react @testing-library/jest-dom`
   - Create `vitest.config.ts` with React plugin
   - Write unit tests for `questValidation.ts`
   - Write component tests for key nodes

3. **Configure Code Splitting** (P3-001, P3-002)
   - Update `vite.config.ts` with manualChunks:
     - vendor-react: react, react-dom, react-router-dom
     - vendor-mantine: @mantine/*
     - vendor-xyflow: @xyflow/react
   - Lazy load Editor component with React.lazy()

4. **Write README.md** (P1-001)
   - Project overview matching implementation_plan.md
   - Quick start instructions
   - Development commands (from justfile)
   - Deployment modes explanation

### Validation
- Run `npm run build` - should pass with smaller chunks
- Run `npm run lint` - should pass
- Run `npm run test` - should pass all tests
```

---

## Audit History

| Date | Auditor | Changes |
|------|---------|---------|
| 2026-01-30 | HytaleArchitect | Initial audit and IMPLEMENTATION_PLAN.md creation |

---

*Document generated by HytaleArchitect agent on 2026-01-30*
