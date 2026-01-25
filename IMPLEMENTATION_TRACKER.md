# HyQuestUI - Implementation Tracker

> **Project**: HyQuestUI (Quest Designer Frontend + Backend)  
> **Type**: React + Vite Application + Hytale Plugin (Nitrado Web Servlet)  
> **Specification**: [SM-20](../LordOfTheTales/specs/05-Quests/SM-20-quest-designer.md), [README.md](./README.md)  
> **API Contract**: [swagger.yaml](./swagger.yaml) (v2.0.0)  
> **Status**: 🟡 In Progress  
> **Target Version**: 1.0.0  
> **Last Updated**: 2026-01-25

---

## C4 Model: Architecture

### Level 1: System Context

```
┌─────────────────────────────────────────────────────────────────┐
│                     Lord of the Tales                           │
│                     (Hytale Server)                              │
│                                                                  │
│  ┌──────────────┐         ┌──────────────┐                     │
│  │ Quest        │         │ HyQuestUI    │                     │
│  │ Framework    │◄────────┤ Web API      │                     │
│  │              │         │ (Servlet)    │                     │
│  └──────────────┘         └──────┬───────┘                     │
│                                   │                              │
└───────────────────────────────────┼──────────────────────────────┘
                                    │ HTTP/REST
                                    │ (Port 19133)
                                    │
                          ┌─────────▼─────────┐
                          │                   │
                          │   HyQuestUI       │      ┌─────────────┐
                          │   (React App)     │◄─────┤ Quest       │
                          │                   │      │ Designer    │
                          │                   │      │ (Admin)     │
                          └───────────────────┘      └─────────────┘
```

**Description**: Admins use HyQuestUI to design quests visually. The React app communicates with a Nitrado Web Servlet running in the Hytale server plugin, which manages quest definitions and integrates with the Quest Framework.

### Level 2: Container Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         HyQuestUI System                             │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                    Frontend (React)                         │    │
│  │                                                              │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │    │
│  │  │ Graph Editor │  │ Quest List   │  │ Template     │     │    │
│  │  │ (React Flow) │  │ (Mantine)    │  │ Library      │     │    │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │    │
│  │         │                  │                  │              │    │
│  │         └──────────────────┼──────────────────┘              │    │
│  │                            │                                 │    │
│  │                   ┌────────▼────────┐                        │    │
│  │                   │ API Client      │                        │    │
│  │                   │ (OpenAPI Gen)   │                        │    │
│  │                   └────────┬────────┘                        │    │
│  └──────────────────────────┼─┬────────────────────────────────┘    │
│                              │ │                                     │
│                              │ │ REST API (JWT Auth)                │
│                              │ │                                     │
│  ┌─────────────────────────┬──▼─────────────────────────────────┐  │
│  │       Backend (Hytale Plugin - Nitrado Web Servlet)          │  │
│  │                                                                │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │  │
│  │  │ Auth         │  │ Quest        │  │ Version      │       │  │
│  │  │ Servlet      │  │ Servlet      │  │ Control      │       │  │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘       │  │
│  │         │                  │                  │                │  │
│  │         └──────────────────┼──────────────────┘                │  │
│  │                            │                                   │  │
│  │                   ┌────────▼────────┐                          │  │
│  │                   │ Quest Service   │                          │  │
│  │                   │ (Business Logic)│                          │  │
│  │                   └────────┬────────┘                          │  │
│  │                            │                                   │  │
│  │            ┌───────────────┼───────────────┐                  │  │
│  │            │               │               │                   │  │
│  │   ┌────────▼──────┐ ┌─────▼──────┐ ┌──────▼──────┐          │  │
│  │   │ Quest         │ │ Template   │ │ Asset       │          │  │
│  │   │ Framework     │ │ Repository │ │ Registry    │          │  │
│  │   │ Integration   │ │            │ │             │          │  │
│  │   └───────────────┘ └────────────┘ └─────────────┘          │  │
│  │                                                                │  │
│  └────────────────────────────────────────────────────────────┬──┘  │
│                                                                │     │
│  ┌─────────────────────────────────────────────────────────┐  │     │
│  │                    Storage Layer                         │  │     │
│  │                                                            │  │     │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │  │     │
│  │  │ Quest JSON   │  │ Version      │  │ Template     │   │  │     │
│  │  │ Files        │  │ History      │  │ Library      │   │  │     │
│  │  │ (quests/)    │  │ (versions/)  │  │ (templates/) │   │  │     │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │  │     │
│  └────────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────────┘
```

### Level 3: Component Diagram (Backend)

```
┌──────────────────────────────────────────────────────────────┐
│              HyQuestUI Plugin (Hytale Server)                │
│                                                               │
│  ┌────────────── Servlets (HTTP Endpoints) ────────────────┐│
│  │                                                           ││
│  │  AuthServlet         QuestServlet        TemplateServlet ││
│  │  /auth/login         /quests             /templates      ││
│  │  /auth/refresh       /quests/{id}        /templates/{id} ││
│  │  /auth/logout        /quests/batch       /debug/simulate ││
│  │                      /quests/{id}/versions                ││
│  │                                                           ││
│  └───────────────────────────┬───────────────────────────────┘│
│                              │                                │
│  ┌────────────── Services (Business Logic) ─────────────────┐│
│  │                          │                                ││
│  │  ┌──────────────────────▼──────────────────────┐         ││
│  │  │          QuestService                        │         ││
│  │  │  - createQuest()                             │         ││
│  │  │  - updateQuest()                             │         ││
│  │  │  - listQuests(filters, pagination)           │         ││
│  │  │  - validateQuest()                           │         ││
│  │  │  - publishQuest()                            │         ││
│  │  └──────────┬────────────────┬──────────────────┘         ││
│  │             │                │                             ││
│  │  ┌──────────▼──────┐  ┌─────▼──────────┐                 ││
│  │  │ VersionService  │  │ TemplateService │                 ││
│  │  │ - saveVersion() │  │ - loadTemplate()│                 ││
│  │  │ - getHistory()  │  │ - instantiate() │                 ││
│  │  │ - diff()        │  │ - saveTemplate()│                 ││
│  │  └─────────────────┘  └────────────────┘                 ││
│  │                                                           ││
│  └───────────────────────────┬───────────────────────────────┘│
│                              │                                │
│  ┌────────────── Repositories (Data Access) ────────────────┐│
│  │                          │                                ││
│  │  ┌──────────────────────▼──────────────────────┐         ││
│  │  │ QuestRepository (JSON File Storage)         │         ││
│  │  │  - save(quest)                               │         ││
│  │  │  - load(questId)                             │         ││
│  │  │  - delete(questId)                           │         ││
│  │  │  - search(query, filters)                    │         ││
│  │  └──────────────────────────────────────────────┘         ││
│  │                                                           ││
│  └───────────────────────────────────────────────────────────┘│
│                                                               │
│  ┌────────────── Integration Layer ─────────────────────────┐│
│  │                                                           ││
│  │  QuestFrameworkAdapter                                   ││
│  │  - convertToFrameworkFormat()                            ││
│  │  - hotReloadQuest()                                      ││
│  │  - validateAgainstSchema()                               ││
│  │                                                           ││
│  │  RegistryAccessor                                        ││
│  │  - getItems()                                            ││
│  │  - getEntities()                                         ││
│  │  - getAssetIcon(namespace, name)                         ││
│  │                                                           ││
│  └───────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘
```

---

## Code Integration Guide

### 1. Plugin Bootstrap (Java)

**File**: `projects/plugins/questui-plugin/src/main/java/com/argonathsystems/questui/QuestUIPlugin.java`

```java
package com.argonathsystems.questui;

import com.hypixel.hytale.plugin.JavaPlugin;
import com.hypixel.hytale.plugin.JavaPluginInit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class QuestUIPlugin implements JavaPlugin {
    private static final Logger LOGGER = LoggerFactory.getLogger(QuestUIPlugin.class);
    
    private QuestService questService;
    private VersionService versionService;
    private TemplateService templateService;
    
    @Override
    public void onEnable() {
        LOGGER.info("Enabling HyQuestUI Plugin...");
        
        // Initialize services
        QuestRepository questRepository = new QuestFileRepository(getDataFolder());
        this.questService = new QuestService(questRepository);
        this.versionService = new VersionService(getDataFolder());
        this.templateService = new TemplateService(getDataFolder());
        
        // Register servlets
        registerServlets();
        
        LOGGER.info("HyQuestUI Plugin enabled successfully!");
    }
    
    private void registerServlets() {
        // Authentication
        registerServlet("/api/v1/auth/login", new AuthServlet());
        registerServlet("/api/v1/auth/refresh", new AuthRefreshServlet());
        
        // Quests
        registerServlet("/api/v1/quests", new QuestListServlet(questService));
        registerServlet("/api/v1/quests/*", new QuestCRUDServlet(questService));
        registerServlet("/api/v1/quests/*/versions", new QuestVersionServlet(versionService));
        registerServlet("/api/v1/quests/*/publish", new QuestPublishServlet(questService));
        
        // Templates
        registerServlet("/api/v1/templates", new TemplateServlet(templateService));
        
        // Registry & Assets
        registerServlet("/api/v1/registry/items", new ItemRegistryServlet());
        registerServlet("/api/v1/registry/entities", new EntityRegistryServlet());
        registerServlet("/api/v1/assets/*", new AssetServlet());
        
        // Configuration & Status
        registerServlet("/api/v1/configuration", new ConfigurationServlet());
        registerServlet("/api/v1/status", new StatusServlet());
        
        // Debug
        registerServlet("/api/v1/debug/assign", new DebugAssignServlet());
        registerServlet("/api/v1/debug/simulate", new DebugSimulateServlet());
    }
    
    private void registerServlet(String path, HttpServlet servlet) {
        // Nitrado web servlet registration
        getServer().getWebServer().registerServlet(path, servlet);
        LOGGER.debug("Registered servlet: {}", path);
    }
}
```

### 2. Authentication Servlet

**File**: `projects/plugins/questui-plugin/src/main/java/com/argonathsystems/questui/servlets/AuthServlet.java`

```java
package com.argonathsystems.questui.servlets;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.google.gson.Gson;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import java.util.Date;

public class AuthServlet extends HttpServlet {
    private static final String SECRET = "your-secret-key"; // Load from config
    private static final long TOKEN_VALIDITY = 24 * 60 * 60 * 1000; // 24 hours
    
    private final Gson gson = new Gson();
    
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json");
        resp.setHeader("Access-Control-Allow-Origin", "*");
        
        // Parse request
        LoginRequest loginReq = gson.fromJson(req.getReader(), LoginRequest.class);
        
        // Validate credentials (check against Hytale player permissions)
        if (validateCredentials(loginReq.username, loginReq.apiKey)) {
            // Generate JWT token
            String token = generateToken(loginReq.username);
            
            LoginResponse response = new LoginResponse();
            response.token = token;
            response.expiresAt = Instant.now().plusMillis(TOKEN_VALIDITY).toString();
            response.user = new User(loginReq.username, "admin", new String[]{"read", "write", "publish", "delete"});
            
            resp.setStatus(200);
            resp.getWriter().write(gson.toJson(response));
        } else {
            resp.setStatus(401);
            resp.getWriter().write("{\"code\":\"UNAUTHORIZED\",\"message\":\"Invalid credentials\"}");
        }
    }
    
    private boolean validateCredentials(String username, String apiKey) {
        // Validate against Hytale server permissions
        // Check if player has "questui.admin" permission
        return getServer().getPlayerManager()
            .getPlayer(username)
            .map(player -> player.hasPermission("questui.admin"))
            .orElse(false);
    }
    
    private String generateToken(String username) {
        Algorithm algorithm = Algorithm.HMAC256(SECRET);
        return JWT.create()
            .withSubject(username)
            .withIssuedAt(new Date())
            .withExpiresAt(new Date(System.currentTimeMillis() + TOKEN_VALIDITY))
            .sign(algorithm);
    }
    
    // DTOs
    static class LoginRequest {
        String username;
        String apiKey;
    }
    
    static class LoginResponse {
        String token;
        String expiresAt;
        User user;
    }
    
    static class User {
        String username;
        String role;
        String[] permissions;
        
        User(String username, String role, String[] permissions) {
            this.username = username;
            this.role = role;
            this.permissions = permissions;
        }
    }
}
```

### 3. Quest Service (Business Logic)

**File**: `projects/plugins/questui-plugin/src/main/java/com/argonathsystems/questui/services/QuestService.java`

```java
package com.argonathsystems.questui.services;

import com.argonathsystems.framework.quest.*;
import com.argonathsystems.questui.models.*;
import com.argonathsystems.questui.repositories.QuestRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;
import java.util.Optional;

public class QuestService {
    private static final Logger LOGGER = LoggerFactory.getLogger(QuestService.class);
    
    private final QuestRepository repository;
    private final QuestValidator validator;
    
    public QuestService(QuestRepository repository) {
        this.repository = repository;
        this.validator = new QuestValidator();
    }
    
    public QuestDefinition createQuest(CreateQuestRequest request) {
        LOGGER.info("Creating new quest: {}", request.getId());
        
        QuestDefinition definition = new QuestDefinition();
        definition.setId(request.getId());
        definition.setMetadata(new QuestMetadata());
        definition.getMetadata().setTitle(request.getTitle());
        definition.getMetadata().setType(request.getType());
        definition.getMetadata().setIsDraft(true);
        definition.setVersion(1);
        definition.setAuthor(request.getAuthor());
        definition.setCreatedAt(Instant.now());
        definition.setUpdatedAt(Instant.now());
        
        repository.save(definition);
        return definition;
    }
    
    public UpdateResult updateQuest(String questId, QuestDefinition updated, String changeDescription, String author) {
        LOGGER.info("Updating quest: {}", questId);
        
        // Optimistic locking check
        Optional<QuestDefinition> existingOpt = repository.load(questId);
        if (existingOpt.isEmpty()) {
            throw new NotFoundException("Quest not found: " + questId);
        }
        
        QuestDefinition existing = existingOpt.get();
        
        // Validate
        ValidationResult validation = validator.validate(updated);
        
        // Update version
        updated.setVersion(existing.getVersion() + 1);
        updated.setUpdatedAt(Instant.now());
        updated.setAuthor(author);
        
        // Save current version to history
        versionService.saveVersion(existing, changeDescription);
        
        // Save updated quest
        repository.save(updated);
        
        // Hot-reload if published
        if (!updated.getMetadata().getIsDraft()) {
            hotReloadQuest(updated);
        }
        
        return new UpdateResult(updated, validation);
    }
    
    public PagedResult<QuestSummary> listQuests(QuestFilters filters, Pagination pagination) {
        return repository.search(filters, pagination);
    }
    
    public void publishQuest(String questId, String changeDescription, String author) {
        LOGGER.info("Publishing quest: {}", questId);
        
        Optional<QuestDefinition> questOpt = repository.load(questId);
        if (questOpt.isEmpty()) {
            throw new NotFoundException("Quest not found: " + questId);
        }
        
        QuestDefinition quest = questOpt.get();
        
        // Validate before publishing
        ValidationResult validation = validator.validate(quest);
        if (!validation.isValid()) {
            throw new ValidationException("Cannot publish quest with errors", validation);
        }
        
        // Mark as published
        quest.getMetadata().setIsDraft(false);
        quest.setPublishedVersion(quest.getVersion());
        quest.setUpdatedAt(Instant.now());
        
        // Save version
        versionService.saveVersion(quest, changeDescription);
        
        // Save quest
        repository.save(quest);
        
        // Hot-reload into Quest Framework
        hotReloadQuest(quest);
    }
    
    private void hotReloadQuest(QuestDefinition definition) {
        // Convert to Quest Framework format and reload
        Quest quest = QuestFrameworkAdapter.convertToFramework(definition);
        
        // Register with Quest Manager
        getQuestManager().registerQuest(quest);
        
        LOGGER.info("Hot-reloaded quest: {}", definition.getId());
    }
}
```

### 4. Frontend API Client Configuration

**File**: `frontend/src/api/client.ts`

```typescript
import { Configuration, DefaultApi } from './generated';
import axios, { AxiosError, AxiosRequestConfig } from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:19133/api/v1';

// Create axios instance with retry logic
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

// Request interceptor for auth
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
    
    // Retry on 401 with token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshResponse = await axios.post(`${BASE_URL}/auth/refresh`);
        const newToken = refreshResponse.data.token;
        localStorage.setItem('authToken', newToken);
        
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('authToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// Configure OpenAPI client
const configuration = new Configuration({
  basePath: BASE_URL,
});

export const apiClient = new DefaultApi(configuration, BASE_URL, axiosInstance);

export default apiClient;
```

### 5. Undo/Redo Command Pattern

**File**: `frontend/src/stores/undoRedoStore.ts`

```typescript
import { create } from 'zustand';

interface Command {
  execute(): void;
  undo(): void;
  description: string;
}

interface UndoRedoState {
  history: Command[];
  currentIndex: number;
  execute: (command: Command) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clear: () => void;
}

export const useUndoRedoStore = create<UndoRedoState>((set, get) => ({
  history: [],
  currentIndex: -1,
  maxSize: 50,
  
  execute: (command: Command) => {
    const { history, currentIndex, maxSize } = get();
    
    // Execute the command
    command.execute();
    
    // Truncate history after current index
    const newHistory = history.slice(0, currentIndex + 1);
    newHistory.push(command);
    
    // Maintain max size
    if (newHistory.length > maxSize) {
      newHistory.shift();
    }
    
    set({
      history: newHistory,
      currentIndex: newHistory.length - 1,
    });
  },
  
  undo: () => {
    const { history, currentIndex } = get();
    
    if (currentIndex >= 0) {
      history[currentIndex].undo();
      set({ currentIndex: currentIndex - 1 });
    }
  },
  
  redo: () => {
    const { history, currentIndex } = get();
    
    if (currentIndex < history.length - 1) {
      const nextIndex = currentIndex + 1;
      history[nextIndex].execute();
      set({ currentIndex: nextIndex });
    }
  },
  
  canUndo: () => get().currentIndex >= 0,
  canRedo: () => get().currentIndex < get().history.length - 1,
  
  clear: () => set({ history: [], currentIndex: -1 }),
}));
```

---

## Phase 1: Project Setup

### UI-001: Project Initialization
**Priority**: 🔴 Critical  
**Status**: ⚪ Not Started  
**Estimated Effort**: 2 hours

**Tasks**:
- [ ] Initialize Vite project: `npm create vite@latest`
- [ ] Configure TypeScript: `tsconfig.json`
- [ ] Install core dependencies:
  ```bash
  npm install @mantine/core @mantine/hooks @mantine/notifications
  npm install @xyflow/react
  npm install axios
  ```
- [ ] Install dev dependencies:
  ```bash
  npm install -D @types/react @types/react-dom
  npm install -D @typescript-eslint/eslint-plugin
  npm install -D prettier
  ```
- [ ] Configure ESLint and Prettier
- [ ] Create `.gitignore`
- [ ] Update `package.json` with project metadata

**Files to Create**:
- `vite.config.ts`
- `tsconfig.json`
- `.eslintrc.json`
- `.prettierrc`

---

### UI-002: Mantine Theme Configuration
**Priority**: 🟠 High  
**Status**: ⚪ Not Started  
**Dependencies**: UI-001  
**Estimated Effort**: 3 hours

**Tasks**:
- [ ] Create Mantine theme provider
- [ ] Define color scheme (dark theme, Hytale-inspired colors):
  ```ts
  primaryColor: '#d4af37' // Gold
  backgroundColor: '#1a1a1a' // Dark grey
  ```
- [ ] Configure custom component styles
- [ ] Set up global CSS with dot-grid background for canvas
- [ ] Configure fonts (if custom)

**Files to Create**:
- `src/theme/theme.ts`
- `src/theme/global.css`
- `src/App.tsx` (with MantineProvider)

---

### UI-003: API Client Generation
**Priority**: 🔴 Critical  
**Status**: ⚪ Not Started  
**Dependencies**: UI-001  
**Estimated Effort**: 2 hours

**Tasks**:
- [ ] Install OpenAPI Generator:
  ```bash
  npm install -D @openapitools/openapi-generator-cli
  ```
- [ ] Generate TypeScript client from `swagger.yaml`:
  ```bash
  openapi-generator-cli generate \
    -i swagger.yaml \
    -g typescript-axios \
    -o src/api/generated
  ```
- [ ] Create API configuration wrapper
- [ ] Set base URL (`http://localhost:19133/api/v1`)
- [ ] Add error interceptors
- [ ] Add retry logic for network errors

**Files to Create**:
- `src/api/client.ts`
- `src/api/generated/**` (auto-generated)
- `scripts/generate-api.sh`

**NPM Script**:
```json
"scripts": {
  "generate:api": "sh scripts/generate-api.sh"
}
```

---

## Phase 2: Core Layout & Navigation

### UI-004: Application Shell
**Priority**: 🔴 Critical  
**Status**: ⚪ Not Started  
**Dependencies**: UI-002  
**Estimated Effort**: 4 hours

**Tasks**:
- [ ] Create `AppShell` layout (Header, Navbar, Main)
- [ ] Implement top toolbar:
  - [ ] Logo/Title
  - [ ] File menu (New, Open, Save)
  - [ ] Server status indicator
  - [ ] Test button
  - [ ] Save button
- [ ] Implement left sidebar (node palette)
- [ ] Implement right sidebar (inspector panel)
- [ ] Make sidebars collapsible
- [ ] Implement responsive breakpoints

**Components to Create**:
- `src/components/Layout/AppShell.tsx`
- `src/components/Layout/Toolbar.tsx`
- `src/components/Layout/Sidebar.tsx`

---

### UI-005: Routing Setup
**Priority**: 🟡 Medium  
**Status**: ⚪ Not Started  
**Dependencies**: UI-004  
**Estimated Effort**: 2 hours

**Routes**:
- `/` - Quest list/dashboard
- `/editor/:questId` - Quest graph editor
- `/import` - Import tool (future)
- `/settings` - Configuration

**Tasks**:
- [ ] Install React Router: `npm install react-router-dom`
- [ ] Configure routes
- [ ] Create route guards (if needed)
- [ ] Implement 404 page

**Files to Create**:
- `src/router/index.tsx`
- `src/pages/Dashboard.tsx`
- `src/pages/Editor.tsx`
- `src/pages/NotFound.tsx`

---

## Phase 3: Graph Editor (React Flow)

### UI-006: Canvas Setup
**Priority**: 🔴 Critical  
**Status**: ⚪ Not Started  
**Dependencies**: UI-004  
**Estimated Effort**: 6 hours

**Tasks**:
- [ ] Create React Flow canvas component
- [ ] Configure background (dot pattern)
- [ ] Implement zoom controls
- [ ] Implement minimap
- [ ] Add panning support
- [ ] Configure connection line styling (Bezier curves)
- [ ] Set up node/edge default styles

**Components to Create**:
- `src/components/GraphEditor/Canvas.tsx`
- `src/components/GraphEditor/Controls.tsx`
- `src/components/GraphEditor/Minimap.tsx`

---

### UI-007: Custom Node Components
**Priority**: 🔴 Critical  
**Status**: ⚪ Not Started  
**Dependencies**: UI-006  
**Estimated Effort**: 12 hours

**Node Types to Create**:
- [ ] **QuestRoot Node** (Green header)
- [ ] **Stage Node** (Blue header)
- [ ] **Objective Node** (Cyan header)
- [ ] **Reward Node** (Gold header)
- [ ] **Condition Node** (Orange header)
- [ ] **Trigger Node** (Purple header)
- [ ] **Dialog Node** (Pink header)

**Node Features**:
- [ ] Color-coded headers based on type
- [ ] Icon representation
- [ ] Label/title display
- [ ] Summary text (e.g., "Kill 5 Orcs")
- [ ] Input/Output handles
- [ ] Selection highlighting
- [ ] Validation error indicators (red border)

**Components to Create**:
- `src/components/Nodes/QuestRootNode.tsx`
- `src/components/Nodes/StageNode.tsx`
- `src/components/Nodes/ObjectiveNode.tsx`
- `src/components/Nodes/RewardNode.tsx`
- `src/components/Nodes/ConditionNode.tsx`
- `src/components/Nodes/TriggerNode.tsx`
- `src/components/Nodes/DialogNode.tsx`
- `src/components/Nodes/BaseNode.tsx` (shared component)

---

### UI-008: Node Palette (Sidebar)
**Priority**: 🟠 High  
**Status**: ⚪ Not Started  
**Dependencies**: UI-007  
**Estimated Effort**: 4 hours

**Tasks**:
- [ ] Create draggable node palette
- [ ] Group nodes by category (Flow, Objectives, Rewards, Logic)
- [ ] Implement search/filter
- [ ] Implement drag-and-drop to canvas
- [ ] Show node type icons
- [ ] Add tooltips with descriptions

**Components to Create**:
- `src/components/Palette/NodePalette.tsx`
- `src/components/Palette/PaletteItem.tsx`

---

### UI-009: Edge Styling & Validation
**Priority**: 🟡 Medium  
**Status**: ⚪ Not Started  
**Dependencies**: UI-006  
**Estimated Effort**: 3 hours

**Tasks**:
- [ ] Style edges based on connection type
- [ ] Add animated flow indicators (optional)
- [ ] Implement edge labels
- [ ] Add edge validation (prevent invalid connections)
- [ ] Implement custom edge delete button

**Components to Create**:
- `src/components/GraphEditor/CustomEdge.tsx`

---

## Phase 4: Inspector Panel (Properties)

### UI-010: Dynamic Property Editor
**Priority**: 🔴 Critical  
**Status**: ⚪ Not Started  
**Dependencies**: UI-007  
**Estimated Effort**: 10 hours

**Tasks**:
- [ ] Create context-aware property panel
- [ ] Implement form generation based on node type
- [ ] Handle node data updates
- [ ] Real-time validation
- [ ] Implement common field types:
  - [ ] Text input
  - [ ] Number input
  - [ ] Select dropdown
  - [ ] Multi-select
  - [ ] Color picker
  - [ ] Item picker (modal)
  - [ ] Entity picker (modal)
  - [ ] Condition builder

**Components to Create**:
- `src/components/Inspector/InspectorPanel.tsx`
- `src/components/Inspector/FieldRenderer.tsx`
- `src/components/Inspector/ItemPicker.tsx`
- `src/components/Inspector/EntityPicker.tsx`
- `src/components/Inspector/ConditionBuilder.tsx`

---

### UI-011: Item Picker Modal
**Priority**: 🟠 High  
**Status**: ⚪ Not Started  
**Dependencies**: UI-003, UI-010  
**Estimated Effort**: 6 hours

**Tasks**:
- [ ] Create modal component with Mantine Modal
- [ ] Fetch items from `/api/v1/registry/items`
- [ ] Display items in grid layout
- [ ] Show item icons (from `/api/v1/assets/{namespace}/{name}`)
- [ ] Implement search/filter
- [ ] Implement pagination
- [ ] Handle item selection

**Components to Create**:
- `src/components/Pickers/ItemPickerModal.tsx`
- `src/components/Pickers/ItemCard.tsx`

---

### UI-012: Entity Picker Modal
**Priority**: 🟠 High  
**Status**: ⚪ Not Started  
**Dependencies**: UI-003, UI-010  
**Estimated Effort**: 4 hours

**Tasks**:
- [ ] Create modal component
- [ ] Fetch entities from `/api/v1/registry/entities`
- [ ] Display as searchable list
- [ ] Show entity icons
- [ ] Handle entity selection

**Components to Create**:
- `src/components/Pickers/EntityPickerModal.tsx`

---

## Phase 5: Quest Management

### UI-013: Quest List/Dashboard
**Priority**: 🟠 High  
**Status**: ⚪ Not Started  
**Dependencies**: UI-003  
**Estimated Effort**: 6 hours

**Tasks**:
- [ ] Fetch quest list from `/api/v1/quests`
- [ ] Display as cards with metadata
- [ ] Implement filter by type (STATIC/TEMPLATE)
- [ ] Implement search
- [ ] Add "New Quest" button
- [ ] Add "Import" button (future)
- [ ] Handle quest deletion (with confirmation)

**Components to Create**:
- `src/pages/Dashboard.tsx`
- `src/components/Quest/QuestCard.tsx`
- `src/components/Quest/QuestFilters.tsx`

---

### UI-014: Quest Load/Save
**Priority**: 🔴 Critical  
**Status**: ⚪ Not Started  
**Dependencies**: UI-006, UI-013  
**Estimated Effort**: 8 hours

**Tasks**:
- [ ] Load quest from API: `GET /api/v1/quests/{id}`
- [ ] Convert API response to React Flow format
- [ ] Populate canvas with nodes and edges
- [ ] Implement save: `PUT /api/v1/quests/{id}`
- [ ] Convert React Flow state to API format
- [ ] Handle save errors (validation)
- [ ] Auto-save (debounced, every 30s)
- [ ] Show unsaved changes indicator

**Utilities to Create**:
- `src/utils/questConverter.ts`
- `src/hooks/useAutoSave.ts`

---

### UI-015: Quest Creation
**Priority**: 🟠 High  
**Status**: ⚪ Not Started  
**Dependencies**: UI-013  
**Estimated Effort**: 3 hours

**Tasks**:
- [ ] Create "New Quest" modal
- [ ] Input fields: ID, Title, Type
- [ ] Call `POST /api/v1/quests`
- [ ] Redirect to editor on success
- [ ] Initialize with QuestRoot node

**Components to Create**:
- `src/components/Quest/NewQuestModal.tsx`

---

## Phase 6: Validation & Testing

### UI-016: Client-Side Validation
**Priority**: 🟠 High  
**Status**: ⚪ Not Started  
**Dependencies**: UI-006  
**Estimated Effort**: 6 hours

**Tasks**:
- [ ] Implement graph validation logic:
  - [ ] Detect orphan nodes
  - [ ] Detect circular dependencies
  - [ ] Ensure single QuestRoot
- [ ] Highlight invalid nodes (red border)
- [ ] Show validation panel with error list
- [ ] Prevent save if errors exist (with override)

**Components to Create**:
- `src/components/Validation/ValidationPanel.tsx`
- `src/utils/graphValidation.ts`

---

### UI-017: Server-Side Validation Integration
**Priority**: 🟡 Medium  
**Status**: ⚪ Not Started  
**Dependencies**: UI-014, UI-016  
**Estimated Effort**: 3 hours

**Tasks**:
- [ ] Call `POST /api/v1/validate` before save
- [ ] Display server validation errors
- [ ] Map errors to specific nodes
- [ ] Show user-friendly error messages

---

### UI-018: Test Mode
**Priority**: 🟢 Low  
**Status**: ⚪ Not Started  
**Dependencies**: UI-014  
**Estimated Effort**: 4 hours

**Tasks**:
- [ ] Implement "Test Quest" button
- [ ] Show dialog to select player
- [ ] Call `POST /api/v1/debug/assign`
- [ ] Display success/error notification
- [ ] Show in-game instructions

**Components to Create**:
- `src/components/Debug/TestQuestDialog.tsx`

---

## Phase 7: Advanced Features

### UI-019: Configuration Loading
**Priority**: 🟡 Medium  
**Status**: ⚪ Not Started  
**Dependencies**: UI-003  
**Estimated Effort**: 4 hours

**Tasks**:
- [ ] Fetch `/api/v1/configuration` on app load
- [ ] Store in global state (Context or Zustand)
- [ ] Use config to:
  - [ ] Populate quest type dropdown
  - [ ] Populate quest category dropdown
  - [ ] Generate dynamic property forms
  - [ ] Validate node configurations

**Files to Create**:
- `src/context/ConfigurationContext.tsx`
- `src/hooks/useConfiguration.ts`

---

### UI-020: Dialog Editor
**Priority**: 🟡 Medium  
**Status**: ⚪ Not Started  
**Dependencies**: UI-010  
**Estimated Effort**: 8 hours

**Tasks**:
- [ ] Create dialog node inspector
- [ ] Input for NPC speaker ID (with entity picker)
- [ ] Rich text editor for dialog text
- [ ] Option list manager:
  - [ ] Add/Remove options
  - [ ] Set option text
  - [ ] Attach conditions to options
- [ ] Visualize option edges on canvas

**Components to Create**:
- `src/components/Inspector/DialogInspector.tsx`
- `src/components/Inspector/DialogOption.tsx`

---

### UI-021: Keyboard Shortcuts
**Priority**: 🟢 Low  
**Status**: ⚪ Not Started  
**Dependencies**: UI-006  
**Estimated Effort**: 3 hours

**Shortcuts to Implement**:
- `Ctrl+S` - Save quest
- `Ctrl+Z` - Undo
- `Ctrl+Y` - Redo
- `Delete` - Delete selected nodes
- `Ctrl+C` - Copy nodes
- `Ctrl+V` - Paste nodes
- `Ctrl+F` - Focus search

**Files to Create**:
- `src/hooks/useKeyboardShortcuts.ts`

---

### UI-022: Undo/Redo System
**Priority**: 🟡 Medium  
**Status**: ⚪ Not Started  
**Dependencies**: UI-006  
**Estimated Effort**: 6 hours

**Tasks**:
- [ ] Implement state history stack
- [ ] Track node/edge changes
- [ ] Implement undo logic
- [ ] Implement redo logic
- [ ] Add toolbar buttons
- [ ] Limit history size (e.g., 50 steps)

**Files to Create**:
- `src/hooks/useHistory.ts`

---

## Phase 8: Polish & Deployment

### UI-023: Error Handling & Notifications
**Priority**: 🟠 High  
**Status**: ⚪ Not Started  
**Dependencies**: UI-003  
**Estimated Effort**: 4 hours

**Tasks**:
- [ ] Implement global error boundary
- [ ] Add Mantine notifications for:
  - [ ] Save success
  - [ ] Save error
  - [ ] Validation warnings
  - [ ] API connection errors
- [ ] Add loading states (skeletons)
- [ ] Add empty states

**Components to Create**:
- `src/components/ErrorBoundary.tsx`
- `src/utils/notifications.ts`

---

### UI-024: Build Optimization
**Priority**: 🟡 Medium  
**Status**: ⚪ Not Started  
**Dependencies**: All core features  
**Estimated Effort**: 3 hours

**Tasks**:
- [ ] Configure Vite for production build
- [ ] Enable code splitting
- [ ] Optimize bundle size
- [ ] Add service worker (optional PWA)
- [ ] Configure asset caching

**Files to Modify**:
- `vite.config.ts`

---

### UI-025: Documentation
**Priority**: 🟡 Medium  
**Status**: ⚪ Not Started  
**Dependencies**: All core features  
**Estimated Effort**: 4 hours

**Tasks**:
- [ ] Write user guide in README.md
- [ ] Document keyboard shortcuts
- [ ] Create video tutorial (optional)
- [ ] Add inline help tooltips
- [ ] Create developer setup guide

---

## Progress Summary

| Phase | Tasks | Completed | In Progress | Not Started | Progress |
|-------|-------|-----------|-------------|-------------|----------|
| Phase 1: Setup | 3 | 0 | 0 | 3 | 0% |
| Phase 2: Layout | 2 | 0 | 0 | 2 | 0% |
| Phase 3: Graph Editor | 4 | 0 | 0 | 4 | 0% |
| Phase 4: Inspector | 3 | 0 | 0 | 3 | 0% |
| Phase 5: Quest Management | 3 | 0 | 0 | 3 | 0% |
| Phase 6: Validation | 3 | 0 | 0 | 3 | 0% |
| Phase 7: Advanced | 4 | 0 | 0 | 4 | 0% |
| Phase 8: Polish | 3 | 0 | 0 | 3 | 0% |
| **TOTAL** | **25** | **0** | **0** | **25** | **0%** |

---

## Blockers & Risks

| ID | Issue | Severity | Mitigation |
|----|-------|----------|------------|
| B001 | Backend API not ready | 🔴 High | Use mock data / JSON server for development |
| B002 | Complex graph state management | 🟡 Medium | Use Zustand or React Flow's built-in state |
| B003 | Performance with large graphs (100+ nodes) | 🟢 Low | Implement virtualization if needed |

---

## Next Actions

1. **UI-001**: Initialize Vite + TypeScript project
2. **UI-002**: Set up Mantine with dark theme
3. **UI-003**: Generate API client from swagger.yaml
4. **UI-004**: Create basic AppShell layout
5. **Parallel**: Mock API responses for frontend-only development

---

**Last Updated**: 2026-01-25
