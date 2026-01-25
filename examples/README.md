# Quest Examples

This folder contains complete, ready-to-use quest templates demonstrating various quest types and design patterns.

## How to Use

1. Open HyQuestUI editor
2. Click the **Import** button (upload icon) in the top right
3. Select one of the JSON files from this folder
4. The quest graph will load with all nodes and connections

## Available Examples

### 🌱 tutorial_first_steps.json
**Type:** Linear Tutorial Quest  
**Difficulty:** Easy  
**Duration:** ~10 minutes

A simple introductory quest perfect for onboarding.

**Features:**
- Linear progression
- Basic dialog interactions
- Gather objectives
- Simple rewards

**Use Case:** First quest for new players, tutorial systems

---

### 🔄 daily_wolf_hunt.json
**Type:** Daily Repeatable Quest  
**Difficulty:** Medium  
**Duration:** ~15 minutes

Daily combat quest with bonus objectives.

**Features:**
- Cooldown checking
- Combat objectives
- Conditional bonus rewards
- Location-based gameplay

**Use Case:** Daily activities, repeatable content, engagement mechanics

---

### ⚔️ dungeon_crypts_descent.json
**Type:** Group Dungeon Quest  
**Difficulty:** Hard  
**Duration:** ~45 minutes

Complex multi-stage dungeon with boss encounter.

**Features:**
- Party requirements (3-5 players)
- Multiple dungeon levels
- Elite encounters
- Boss fight
- Speed run challenge timer
- High-value loot

**Use Case:** Endgame PvE content, group activities, challenging content

---

### ⚡ event_merchant_rescue.json
**Type:** Dynamic Zone Event  
**Difficulty:** Medium  
**Duration:** ~10 minutes (timed)

Time-sensitive world event with dynamic spawning.

**Features:**
- Random spawn location
- Time pressure (5-minute timer)
- Server-wide notifications
- Variable rewards based on performance
- Emergent gameplay

**Use Case:** Open world events, dynamic content, player engagement

---

## Quest Design Patterns

### Node Types Used

| Node | Purpose | Examples |
|------|---------|----------|
| **Quest Root** | Starting point | All quests begin here |
| **Stage** | Major quest phases | "Level 1: Entrance Hall" |
| **Objective** | Specific tasks | Gather items, kill enemies |
| **Dialog** | NPC interactions | Quest givers, story moments |
| **Condition** | Branching logic | Check if bonus completed |
| **Trigger** | Event activation | Spawn enemies, activate traps |
| **Timer** | Time constraints | Daily cooldowns, speed runs |
| **Reward** | Quest completion | Items, XP, currency |
| **Check** | Verify requirements | Party size, cooldowns |
| **Location** | Go to places | Navigate to quest area |
| **Combat** | Fight enemies | Kill X enemies |
| **Comment** | Design notes | Documentation |

### Connection Patterns

- **Linear:** Root → Dialog → Objective → Reward
- **Parallel:** Stage → [Objective 1, Objective 2] → Next Stage
- **Branching:** Condition → [Path A, Path B]
- **Timed:** Timer → Failure/Success paths

## Customization Tips

1. **Modify Node Properties:**
   - Click any node to edit in the right panel
   - Change NPC names, dialog text, item IDs
   - Adjust counts, durations, rewards

2. **Add More Nodes:**
   - Drag from left palette
   - Connect input ports (left) to output ports (right)
   - Nodes snap to grid for clean layouts

3. **Export Your Changes:**
   - Click Export button to save modified version
   - Share with team or back up your work

4. **Mix and Match:**
   - Combine patterns from different examples
   - Add daily cooldowns to dungeon quests
   - Add branching dialog to linear quests

## Best Practices

1. **Always start with Quest Root node**
2. **Use Stages to organize complex quests**
3. **Add Comments to document your design logic**
4. **Group related objectives under same Stage**
5. **Provide clear failure paths in Conditions**
6. **Balance rewards with difficulty/time investment**
7. **Test timer durations thoroughly**
8. **Use descriptive node labels**

## Need Help?

- Check in-game tooltips for node descriptions
- Use the Properties Inspector (right panel) for detailed configuration
- Experiment with the examples to learn patterns
- Export your work frequently to avoid data loss

---

**Version:** 1.0  
**Last Updated:** January 25, 2026
