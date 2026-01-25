# HyQuestUI API Integration Guide

## Table of Contents
- [Java Mod Integration](#java-mod-integration)
- [REST API Reference](#rest-api-reference)
- [Quest JSON Schema](#quest-json-schema)
- [Event System](#event-system)
- [Server-Side Processing](#server-side-processing)

---

## Java Mod Integration

### Overview
HyQuestUI exports quest definitions as JSON files that can be loaded by your Hytale mod at runtime. This allows designers to create quests visually while developers implement the game logic.

### Project Structure
```
your-mod/
├── src/main/java/
│   └── com/yourmod/quests/
│       ├── QuestLoader.java
│       ├── QuestManager.java
│       ├── QuestDefinition.java
│       └── nodes/
│           ├── QuestNode.java
│           ├── StageNode.java
│           └── ObjectiveNode.java
└── src/main/resources/
    └── quests/
        ├── tutorial_first_steps.json
        ├── daily_wolf_hunt.json
        └── dungeon_crypts_descent.json
```

---

## Quest Loader Implementation

### Basic Quest Loader

```java
package com.yourmod.quests;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;
import java.util.logging.Logger;

public class QuestLoader {
    private static final Logger LOGGER = Logger.getLogger(QuestLoader.class.getName());
    private static final Gson GSON = new GsonBuilder()
        .setPrettyPrinting()
        .create();
    
    private final Map<String, QuestDefinition> quests = new HashMap<>();
    private final Path questDataPath;
    
    public QuestLoader(Path dataDirectory) {
        this.questDataPath = dataDirectory.resolve("quests");
    }
    
    /**
     * Load all quest JSON files from resources and data directory
     */
    public void loadQuests() {
        // Load from JAR resources
        loadQuestsFromResources();
        
        // Load from external data directory (overrides)
        if (Files.exists(questDataPath)) {
            loadQuestsFromDirectory(questDataPath);
        }
        
        LOGGER.info("Loaded " + quests.size() + " quests");
    }
    
    /**
     * Load quests from JAR resources
     */
    private void loadQuestsFromResources() {
        try {
            // Load quest list
            InputStream listStream = getClass()
                .getResourceAsStream("/quests/quest_list.json");
            
            if (listStream == null) {
                LOGGER.warning("quest_list.json not found in resources");
                return;
            }
            
            String[] questFiles = GSON.fromJson(
                new InputStreamReader(listStream),
                String[].class
            );
            
            for (String questFile : questFiles) {
                loadQuestFromResource("/quests/" + questFile);
            }
            
        } catch (Exception e) {
            LOGGER.severe("Failed to load quests from resources: " + e.getMessage());
        }
    }
    
    /**
     * Load a single quest from resources
     */
    private void loadQuestFromResource(String resourcePath) {
        try (InputStream stream = getClass().getResourceAsStream(resourcePath)) {
            if (stream == null) {
                LOGGER.warning("Quest not found: " + resourcePath);
                return;
            }
            
            QuestDefinition quest = GSON.fromJson(
                new InputStreamReader(stream),
                QuestDefinition.class
            );
            
            registerQuest(quest);
            
        } catch (Exception e) {
            LOGGER.severe("Failed to load quest " + resourcePath + ": " + e.getMessage());
        }
    }
    
    /**
     * Load quests from external directory (hot-reload support)
     */
    private void loadQuestsFromDirectory(Path directory) {
        try {
            Files.walk(directory)
                .filter(path -> path.toString().endsWith(".json"))
                .forEach(this::loadQuestFromFile);
        } catch (Exception e) {
            LOGGER.severe("Failed to load quests from directory: " + e.getMessage());
        }
    }
    
    /**
     * Load a single quest from file
     */
    private void loadQuestFromFile(Path questFile) {
        try {
            QuestDefinition quest = GSON.fromJson(
                Files.newBufferedReader(questFile),
                QuestDefinition.class
            );
            
            registerQuest(quest);
            LOGGER.info("Loaded quest: " + quest.getId());
            
        } catch (Exception e) {
            LOGGER.severe("Failed to load quest from " + questFile + ": " + e.getMessage());
        }
    }
    
    /**
     * Register a quest definition
     */
    private void registerQuest(QuestDefinition quest) {
        // Validate required fields
        if (quest.getId() == null || quest.getId().isEmpty()) {
            throw new IllegalArgumentException("Quest ID cannot be null or empty");
        }
        
        if (quest.getNodes() == null || quest.getNodes().isEmpty()) {
            throw new IllegalArgumentException("Quest must have at least one node");
        }
        
        // Validate quest structure
        validateQuestStructure(quest);
        
        // Store quest
        quests.put(quest.getId(), quest);
    }
    
    /**
     * Validate quest has required nodes and valid structure
     */
    private void validateQuestStructure(QuestDefinition quest) {
        boolean hasRoot = quest.getNodes().stream()
            .anyMatch(node -> "questRoot".equals(node.getType()));
        
        if (!hasRoot) {
            throw new IllegalArgumentException(
                "Quest " + quest.getId() + " must have a questRoot node"
            );
        }
        
        // Validate all edge references exist
        if (quest.getEdges() != null) {
            quest.getEdges().forEach(edge -> {
                if (!hasNode(quest, edge.getSource())) {
                    throw new IllegalArgumentException(
                        "Edge references non-existent source node: " + edge.getSource()
                    );
                }
                if (!hasNode(quest, edge.getTarget())) {
                    throw new IllegalArgumentException(
                        "Edge references non-existent target node: " + edge.getTarget()
                    );
                }
            });
        }
    }
    
    private boolean hasNode(QuestDefinition quest, String nodeId) {
        return quest.getNodes().stream()
            .anyMatch(node -> nodeId.equals(node.getId()));
    }
    
    /**
     * Get a quest by ID
     */
    public QuestDefinition getQuest(String questId) {
        return quests.get(questId);
    }
    
    /**
     * Reload all quests (hot-reload support)
     */
    public void reloadQuests() {
        quests.clear();
        loadQuests();
    }
}
```

---

## Quest Data Models

### QuestDefinition.java

```java
package com.yourmod.quests;

import java.util.List;
import java.util.Map;

public class QuestDefinition {
    private String id;
    private String title;
    private Map<String, Object> metadata;
    private List<QuestNode> nodes;
    private List<QuestEdge> edges;
    
    // Getters and setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    
    public Map<String, Object> getMetadata() { return metadata; }
    public void setMetadata(Map<String, Object> metadata) { this.metadata = metadata; }
    
    public List<QuestNode> getNodes() { return nodes; }
    public void setNodes(List<QuestNode> nodes) { this.nodes = nodes; }
    
    public List<QuestEdge> getEdges() { return edges; }
    public void setEdges(List<QuestEdge> edges) { this.edges = edges; }
    
    // Helper methods
    public QuestNode getRootNode() {
        return nodes.stream()
            .filter(node -> "questRoot".equals(node.getType()))
            .findFirst()
            .orElse(null);
    }
    
    public List<QuestNode> getNextNodes(String currentNodeId) {
        return edges.stream()
            .filter(edge -> edge.getSource().equals(currentNodeId))
            .map(edge -> getNodeById(edge.getTarget()))
            .filter(node -> node != null)
            .toList();
    }
    
    public QuestNode getNodeById(String nodeId) {
        return nodes.stream()
            .filter(node -> node.getId().equals(nodeId))
            .findFirst()
            .orElse(null);
    }
}
```

### QuestNode.java

```java
package com.yourmod.quests;

import java.util.Map;

public class QuestNode {
    private String id;
    private String type;
    private Position position;
    private NodeData data;
    
    public static class Position {
        private double x;
        private double y;
        
        public double getX() { return x; }
        public void setX(double x) { this.x = x; }
        
        public double getY() { return y; }
        public void setY(double y) { this.y = y; }
    }
    
    public static class NodeData {
        private String label;
        private Map<String, Object> config;
        
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        
        public Map<String, Object> getConfig() { return config; }
        public void setConfig(Map<String, Object> config) { this.config = config; }
        
        @SuppressWarnings("unchecked")
        public <T> T getConfigValue(String key, Class<T> type) {
            if (config == null) return null;
            Object value = config.get(key);
            if (value == null) return null;
            return type.cast(value);
        }
    }
    
    // Getters and setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    
    public Position getPosition() { return position; }
    public void setPosition(Position position) { this.position = position; }
    
    public NodeData getData() { return data; }
    public void setData(NodeData data) { this.data = data; }
}
```

### QuestEdge.java

```java
package com.yourmod.quests;

public class QuestEdge {
    private String id;
    private String source;
    private String target;
    private String label;
    
    // Getters and setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
    
    public String getTarget() { return target; }
    public void setTarget(String target) { this.target = target; }
    
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
}
```

---

## Quest Manager (Runtime)

### QuestManager.java

```java
package com.yourmod.quests;

import java.util.*;

public class QuestManager {
    private final QuestLoader questLoader;
    private final Map<UUID, PlayerQuestState> playerStates = new HashMap<>();
    
    public QuestManager(QuestLoader questLoader) {
        this.questLoader = questLoader;
    }
    
    /**
     * Start a quest for a player
     */
    public void startQuest(UUID playerId, String questId) {
        QuestDefinition quest = questLoader.getQuest(questId);
        if (quest == null) {
            throw new IllegalArgumentException("Quest not found: " + questId);
        }
        
        PlayerQuestState state = getOrCreatePlayerState(playerId);
        
        // Check if already active
        if (state.hasActiveQuest(questId)) {
            throw new IllegalStateException("Quest already active: " + questId);
        }
        
        // Get root node
        QuestNode root = quest.getRootNode();
        if (root == null) {
            throw new IllegalStateException("Quest has no root node: " + questId);
        }
        
        // Create active quest
        ActiveQuest activeQuest = new ActiveQuest(quest, root.getId());
        state.addActiveQuest(activeQuest);
        
        // Fire quest started event
        fireQuestStartedEvent(playerId, questId);
    }
    
    /**
     * Progress a player's quest to the next node
     */
    public void progressQuest(UUID playerId, String questId, String nextNodeId) {
        PlayerQuestState state = playerStates.get(playerId);
        if (state == null) {
            throw new IllegalStateException("Player has no quest state");
        }
        
        ActiveQuest activeQuest = state.getActiveQuest(questId);
        if (activeQuest == null) {
            throw new IllegalStateException("Quest not active: " + questId);
        }
        
        // Validate transition
        QuestDefinition quest = questLoader.getQuest(questId);
        List<QuestNode> nextNodes = quest.getNextNodes(activeQuest.getCurrentNodeId());
        
        boolean isValidTransition = nextNodes.stream()
            .anyMatch(node -> node.getId().equals(nextNodeId));
        
        if (!isValidTransition) {
            throw new IllegalStateException("Invalid quest transition");
        }
        
        // Update state
        activeQuest.moveToNode(nextNodeId);
        
        // Check if quest completed
        QuestNode currentNode = quest.getNodeById(nextNodeId);
        if ("reward".equals(currentNode.getType())) {
            completeQuest(playerId, questId);
        } else {
            fireQuestProgressedEvent(playerId, questId, nextNodeId);
        }
    }
    
    /**
     * Complete a quest
     */
    private void completeQuest(UUID playerId, String questId) {
        PlayerQuestState state = playerStates.get(playerId);
        ActiveQuest activeQuest = state.removeActiveQuest(questId);
        
        if (activeQuest != null) {
            state.addCompletedQuest(questId);
            fireQuestCompletedEvent(playerId, questId);
        }
    }
    
    /**
     * Check if player can start a quest (prerequisites)
     */
    public boolean canStartQuest(UUID playerId, String questId) {
        QuestDefinition quest = questLoader.getQuest(questId);
        if (quest == null) return false;
        
        PlayerQuestState state = playerStates.get(playerId);
        if (state == null) return true; // No prerequisites needed
        
        // Check if already completed or active
        if (state.hasCompletedQuest(questId) || state.hasActiveQuest(questId)) {
            return false;
        }
        
        // Check prerequisites from metadata
        @SuppressWarnings("unchecked")
        Map<String, Object> metadata = quest.getMetadata();
        if (metadata != null && metadata.containsKey("requiredQuestId")) {
            String requiredQuest = (String) metadata.get("requiredQuestId");
            if (requiredQuest != null && !requiredQuest.isEmpty()) {
                return state.hasCompletedQuest(requiredQuest);
            }
        }
        
        return true;
    }
    
    private PlayerQuestState getOrCreatePlayerState(UUID playerId) {
        return playerStates.computeIfAbsent(playerId, k -> new PlayerQuestState());
    }
    
    // Event firing methods (integrate with your event system)
    private void fireQuestStartedEvent(UUID playerId, String questId) {
        // EventBus.post(new QuestStartedEvent(playerId, questId));
    }
    
    private void fireQuestProgressedEvent(UUID playerId, String questId, String nodeId) {
        // EventBus.post(new QuestProgressedEvent(playerId, questId, nodeId));
    }
    
    private void fireQuestCompletedEvent(UUID playerId, String questId) {
        // EventBus.post(new QuestCompletedEvent(playerId, questId));
    }
}
```

### PlayerQuestState.java

```java
package com.yourmod.quests;

import java.util.*;

public class PlayerQuestState {
    private final Map<String, ActiveQuest> activeQuests = new HashMap<>();
    private final Set<String> completedQuests = new HashSet<>();
    
    public void addActiveQuest(ActiveQuest quest) {
        activeQuests.put(quest.getQuestId(), quest);
    }
    
    public ActiveQuest getActiveQuest(String questId) {
        return activeQuests.get(questId);
    }
    
    public ActiveQuest removeActiveQuest(String questId) {
        return activeQuests.remove(questId);
    }
    
    public boolean hasActiveQuest(String questId) {
        return activeQuests.containsKey(questId);
    }
    
    public void addCompletedQuest(String questId) {
        completedQuests.add(questId);
    }
    
    public boolean hasCompletedQuest(String questId) {
        return completedQuests.contains(questId);
    }
    
    public Collection<ActiveQuest> getActiveQuests() {
        return activeQuests.values();
    }
}
```

### ActiveQuest.java

```java
package com.yourmod.quests;

import java.util.*;

public class ActiveQuest {
    private final QuestDefinition definition;
    private String currentNodeId;
    private final List<String> visitedNodes = new ArrayList<>();
    private final long startTime;
    
    public ActiveQuest(QuestDefinition definition, String startNodeId) {
        this.definition = definition;
        this.currentNodeId = startNodeId;
        this.startTime = System.currentTimeMillis();
        visitedNodes.add(startNodeId);
    }
    
    public void moveToNode(String nodeId) {
        currentNodeId = nodeId;
        visitedNodes.add(nodeId);
    }
    
    public String getQuestId() {
        return definition.getId();
    }
    
    public String getCurrentNodeId() {
        return currentNodeId;
    }
    
    public List<String> getVisitedNodes() {
        return Collections.unmodifiableList(visitedNodes);
    }
    
    public long getStartTime() {
        return startTime;
    }
    
    public QuestDefinition getDefinition() {
        return definition;
    }
}
```

---

## Integration Example

### Mod Initialization

```java
package com.yourmod;

import com.yourmod.quests.*;
import java.nio.file.Path;

public class YourModInitializer {
    private QuestLoader questLoader;
    private QuestManager questManager;
    
    public void onInitialize(Path modDataDirectory) {
        // Initialize quest system
        questLoader = new QuestLoader(modDataDirectory);
        questLoader.loadQuests();
        
        questManager = new QuestManager(questLoader);
        
        // Register command for hot-reload
        registerReloadCommand();
    }
    
    private void registerReloadCommand() {
        // Register "/reloadquests" command
        // CommandRegistry.register("reloadquests", (sender, args) -> {
        //     questLoader.reloadQuests();
        //     sender.sendMessage("Reloaded " + questLoader.getQuests().size() + " quests");
        // });
    }
    
    public QuestManager getQuestManager() {
        return questManager;
    }
}
```

### Event Handling

```java
package com.yourmod.listeners;

import com.yourmod.quests.*;
import java.util.UUID;

public class QuestEventListener {
    private final QuestManager questManager;
    
    public QuestEventListener(QuestManager questManager) {
        this.questManager = questManager;
    }
    
    // Example: NPC interaction triggers quest
    public void onNpcInteract(UUID playerId, String npcId) {
        // Check if NPC starts a quest
        String questId = getNpcQuestId(npcId);
        if (questId != null && questManager.canStartQuest(playerId, questId)) {
            questManager.startQuest(playerId, questId);
        }
    }
    
    // Example: Entity death progresses quest objective
    public void onEntityDeath(UUID playerId, String entityType) {
        // Find active quests with kill objectives
        // Progress them if criteria met
    }
    
    private String getNpcQuestId(String npcId) {
        // Map NPC IDs to quest IDs
        return null;
    }
}
```

---

## REST API Reference

HyQuestUI can optionally expose a REST API for runtime quest management.

### Endpoints

#### GET /api/quests
Get all available quests.

**Response:**
```json
[
  {
    "id": "tutorial_first_steps",
    "title": "First Steps in Middle-earth",
    "metadata": {
      "level": 1,
      "category": "tutorial"
    }
  }
]
```

#### GET /api/quests/:questId
Get a specific quest definition.

**Response:**
```json
{
  "id": "tutorial_first_steps",
  "title": "First Steps in Middle-earth",
  "metadata": { ... },
  "nodes": [ ... ],
  "edges": [ ... ]
}
```

#### POST /api/quests
Create a new quest (requires authentication).

**Request:**
```json
{
  "id": "new_quest",
  "title": "New Quest",
  "nodes": [],
  "edges": []
}
```

#### PUT /api/quests/:questId
Update an existing quest.

#### DELETE /api/quests/:questId
Delete a quest.

---

## Quest JSON Schema

Full JSON schema for validation:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["id", "title", "nodes"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9_]+$"
    },
    "title": {
      "type": "string",
      "minLength": 1
    },
    "metadata": {
      "type": "object"
    },
    "nodes": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": ["id", "type", "data"],
        "properties": {
          "id": { "type": "string" },
          "type": {
            "enum": ["questRoot", "stage", "objective", "condition", "reward"]
          },
          "position": {
            "type": "object",
            "properties": {
              "x": { "type": "number" },
              "y": { "type": "number" }
            }
          },
          "data": {
            "type": "object",
            "properties": {
              "label": { "type": "string" },
              "config": { "type": "object" }
            }
          }
        }
      }
    },
    "edges": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "source", "target"],
        "properties": {
          "id": { "type": "string" },
          "source": { "type": "string" },
          "target": { "type": "string" },
          "label": { "type": "string" }
        }
      }
    }
  }
}
```

---

## Lord of the Tales Specific Integration

### Quest Framework Integration

```java
// Integration with Lord of the Tales Quest Framework (SF-11)
import com.argonath.framework.quest.QuestFramework;
import com.argonath.framework.event.EventBus;

public class LottQuestAdapter {
    private final QuestFramework questFramework;
    private final QuestLoader questLoader;
    
    public void initialize() {
        // Load HyQuestUI-designed quests
        questLoader.loadQuests();
        
        // Register with framework
        questLoader.getQuests().values().forEach(quest -> {
            questFramework.registerQuest(convertToFrameworkQuest(quest));
        });
    }
    
    private com.argonath.framework.quest.Quest convertToFrameworkQuest(
        QuestDefinition hyQuestDef
    ) {
        // Convert HyQuestUI format to framework format
        // Map nodes to framework objectives
        // Return framework Quest object
        return null; // Implementation details depend on framework
    }
}
```

---

For more information:
- [Usage Guide](./USAGE.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Lord of the Tales Documentation](../LordOfTheTales/docs/)
