/**
 * Unit tests for questConverters.ts
 * 
 * Tests the quest format conversion utilities for CustomNPCs and BetterQuesting.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { 
  convertCustomNPCsQuest, 
  convertBetterQuestingQuest, 
  autoConvertQuest 
} from './questConverters';

// Mock console.log to avoid noise during tests
beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('convertCustomNPCsQuest', () => {
  describe('basic conversion', () => {
    it('should convert a minimal CustomNPCs quest', () => {
      const input = {
        QuestTitle: 'Test Quest',
        QuestText: 'A test description'
      };
      
      const result = convertCustomNPCsQuest(input);
      
      expect(result.metadata.title).toBe('Test Quest');
      expect(result.metadata.description).toBe('A test description');
      expect(result.metadata.sourceFormat).toBe('CustomNPCs');
      expect(result.nodes.length).toBeGreaterThanOrEqual(2); // root + success at minimum
      expect(result.nodes.some(n => n.type === 'questRoot')).toBe(true);
      expect(result.nodes.some(n => n.type === 'questSuccess')).toBe(true);
    });

    it('should use default values for missing fields', () => {
      const input = {};
      
      const result = convertCustomNPCsQuest(input);
      
      expect(result.metadata.title).toBe('Imported Quest');
      expect(result.nodes.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('task conversion', () => {
    it('should convert kill tasks to kill objectives', () => {
      const input = {
        QuestTitle: 'Slay Monsters',
        Tasks: [
          { Type: 'kill', Target: 'wolf', Amount: 10 }
        ]
      };
      
      const result = convertCustomNPCsQuest(input);
      
      const objectiveNode = result.nodes.find(n => n.type === 'objective');
      expect(objectiveNode).toBeDefined();
      expect(objectiveNode?.data.config.type).toBe('kill');
      expect(objectiveNode?.data.config.target).toBe('wolf');
      expect(objectiveNode?.data.config.count).toBe(10);
    });

    it('should convert item tasks to gather objectives', () => {
      const input = {
        QuestTitle: 'Gather Items',
        Tasks: [
          { Type: 'item', Target: 'iron_ore', Amount: 5 }
        ]
      };
      
      const result = convertCustomNPCsQuest(input);
      
      const objectiveNode = result.nodes.find(n => n.type === 'objective');
      expect(objectiveNode).toBeDefined();
      expect(objectiveNode?.data.config.type).toBe('gather');
    });

    it('should convert dialog tasks to interact objectives', () => {
      const input = {
        QuestTitle: 'Talk to NPC',
        Tasks: [
          { Type: 'dialog', Target: 'innkeeper' }
        ]
      };
      
      const result = convertCustomNPCsQuest(input);
      
      const objectiveNode = result.nodes.find(n => n.type === 'objective');
      expect(objectiveNode).toBeDefined();
      expect(objectiveNode?.data.config.type).toBe('interact');
    });

    it('should convert location tasks to explore objectives', () => {
      const input = {
        QuestTitle: 'Visit Location',
        Tasks: [
          { Type: 'location', Target: 'castle' }
        ]
      };
      
      const result = convertCustomNPCsQuest(input);
      
      const objectiveNode = result.nodes.find(n => n.type === 'objective');
      expect(objectiveNode).toBeDefined();
      expect(objectiveNode?.data.config.type).toBe('explore');
    });

    it('should convert multiple tasks in sequence', () => {
      const input = {
        QuestTitle: 'Multi-Task Quest',
        Tasks: [
          { Type: 'dialog', Target: 'guard', Amount: 1 },
          { Type: 'kill', Target: 'bandit', Amount: 5 },
          { Type: 'item', Target: 'stolen_goods', Amount: 3 }
        ]
      };
      
      const result = convertCustomNPCsQuest(input);
      
      const objectives = result.nodes.filter(n => n.type === 'objective');
      expect(objectives).toHaveLength(3);
      
      // Check that edges connect them
      expect(result.edges.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('reward conversion', () => {
    it('should convert rewards to a reward node', () => {
      const input = {
        QuestTitle: 'Rewarding Quest',
        Rewards: {
          Experience: 500,
          Items: ['sword', 'shield']
        }
      };
      
      const result = convertCustomNPCsQuest(input);
      
      const rewardNode = result.nodes.find(n => n.type === 'reward');
      expect(rewardNode).toBeDefined();
      expect(rewardNode?.data.config.experience).toBe(500);
    });
  });

  describe('graph connectivity', () => {
    it('should create connected edges from root to success', () => {
      const input = {
        QuestTitle: 'Connected Quest',
        Tasks: [
          { Type: 'dialog', Target: 'npc' }
        ],
        Rewards: { Experience: 100 }
      };
      
      const result = convertCustomNPCsQuest(input);
      
      // Should have edges connecting all nodes
      expect(result.edges.length).toBeGreaterThanOrEqual(3);
      
      // All edges should have valid source and target
      result.edges.forEach(edge => {
        expect(edge.source).toBeDefined();
        expect(edge.target).toBeDefined();
        expect(result.nodes.some(n => n.id === edge.source)).toBe(true);
        expect(result.nodes.some(n => n.id === edge.target)).toBe(true);
      });
    });
  });
});

describe('convertBetterQuestingQuest', () => {
  describe('basic conversion', () => {
    it('should convert a minimal BetterQuesting quest', () => {
      const input = {
        name: 'BQ Test Quest',
        desc: 'A BetterQuesting description'
      };
      
      const result = convertBetterQuestingQuest(input);
      
      expect(result.metadata.title).toBe('BQ Test Quest');
      expect(result.metadata.description).toBe('A BetterQuesting description');
      expect(result.metadata.sourceFormat).toBe('BetterQuesting');
      expect(result.nodes.some(n => n.type === 'questRoot')).toBe(true);
      expect(result.nodes.some(n => n.type === 'questSuccess')).toBe(true);
    });

    it('should handle properties object', () => {
      const input = {
        properties: {
          betterquesting: {
            name: 'Nested Quest Name',
            desc: 'Nested description'
          }
        }
      };
      
      const result = convertBetterQuestingQuest(input);
      
      expect(result.metadata.title).toBe('Nested Quest Name');
    });
  });

  describe('task conversion', () => {
    it('should convert tasks object to objectives', () => {
      const input = {
        name: 'Task Quest',
        tasks: {
          '0': { taskID: 'bq_standard:retrieval', item: 'iron_ingot', count: 10 },
          '1': { taskID: 'bq_standard:hunt', target: 'zombie', count: 5 }
        }
      };
      
      const result = convertBetterQuestingQuest(input);
      
      const objectives = result.nodes.filter(n => n.type === 'objective');
      expect(objectives).toHaveLength(2);
    });

    it('should convert retrieval tasks to gather objectives', () => {
      const input = {
        name: 'Retrieval Quest',
        tasks: {
          '0': { taskID: 'bq_standard:retrieval', item: 'diamond', count: 3 }
        }
      };
      
      const result = convertBetterQuestingQuest(input);
      
      const objectiveNode = result.nodes.find(n => n.type === 'objective');
      expect(objectiveNode).toBeDefined();
      expect(objectiveNode?.data.config.type).toBe('gather');
    });

    it('should convert hunt tasks to kill objectives', () => {
      const input = {
        name: 'Hunt Quest',
        tasks: {
          '0': { taskID: 'bq_standard:hunt', target: 'spider', count: 8 }
        }
      };
      
      const result = convertBetterQuestingQuest(input);
      
      const objectiveNode = result.nodes.find(n => n.type === 'objective');
      expect(objectiveNode).toBeDefined();
      expect(objectiveNode?.data.config.type).toBe('kill');
    });

    it('should handle array-style tasks', () => {
      const input = {
        name: 'Array Task Quest',
        tasks: [
          { taskID: 'bq_standard:retrieval', item: 'gold', count: 5 }
        ]
      };
      
      const result = convertBetterQuestingQuest(input);
      
      const objectives = result.nodes.filter(n => n.type === 'objective');
      expect(objectives.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('reward conversion', () => {
    it('should convert rewards object to reward node', () => {
      const input = {
        name: 'Reward Quest',
        rewards: {
          '0': { rewardID: 'bq_standard:item', items: ['emerald'] }
        }
      };
      
      const result = convertBetterQuestingQuest(input);
      
      const rewardNode = result.nodes.find(n => n.type === 'reward');
      expect(rewardNode).toBeDefined();
    });

    it('should handle array-style rewards', () => {
      const input = {
        name: 'Array Reward Quest',
        rewards: [
          { rewardID: 'bq_standard:xp', amount: 1000 }
        ]
      };
      
      const result = convertBetterQuestingQuest(input);
      
      const rewardNode = result.nodes.find(n => n.type === 'reward');
      expect(rewardNode).toBeDefined();
    });
  });
});

describe('autoConvertQuest', () => {
  describe('format detection', () => {
    it('should detect CustomNPCs format by QuestTitle', () => {
      const input = {
        QuestTitle: 'CustomNPC Quest',
        Tasks: []
      };
      
      const result = autoConvertQuest(input);
      
      expect(result).not.toBeNull();
      expect(result?.metadata.sourceFormat).toBe('CustomNPCs');
    });

    it('should detect CustomNPCs format by QuestText', () => {
      const input = {
        QuestText: 'Some quest text'
      };
      
      const result = autoConvertQuest(input);
      
      expect(result).not.toBeNull();
      expect(result?.metadata.sourceFormat).toBe('CustomNPCs');
    });

    it('should detect BetterQuesting format by properties.betterquesting', () => {
      const input = {
        properties: {
          betterquesting: {
            name: 'BQ Quest'
          }
        }
      };
      
      const result = autoConvertQuest(input);
      
      expect(result).not.toBeNull();
      expect(result?.metadata.sourceFormat).toBe('BetterQuesting');
    });

    it('should detect BetterQuesting format by tasks with taskID', () => {
      const input = {
        name: 'Some Quest',
        tasks: {
          '0': { taskID: 'bq_standard:hunt' }
        }
      };
      
      const result = autoConvertQuest(input);
      
      expect(result).not.toBeNull();
      expect(result?.metadata.sourceFormat).toBe('BetterQuesting');
    });

    it('should detect BetterQuesting format by rewards with rewardID', () => {
      const input = {
        name: 'Some Quest',
        rewards: {
          '0': { rewardID: 'bq_standard:item' }
        }
      };
      
      const result = autoConvertQuest(input);
      
      expect(result).not.toBeNull();
      expect(result?.metadata.sourceFormat).toBe('BetterQuesting');
    });

    it('should return null for unrecognized format', () => {
      const input = {
        unknownField: 'value',
        anotherField: 123
      };
      
      const result = autoConvertQuest(input);
      
      expect(result).toBeNull();
    });

    it('should return null for empty object', () => {
      const result = autoConvertQuest({});
      
      expect(result).toBeNull();
    });
  });

  describe('priority handling', () => {
    it('should prefer CustomNPCs when both formats detected', () => {
      // Edge case: object has properties from both formats
      const input = {
        QuestTitle: 'Hybrid Quest',
        name: 'Also a name',
        tasks: { '0': { taskID: 'bq_standard:hunt' } }
      };
      
      const result = autoConvertQuest(input);
      
      expect(result).not.toBeNull();
      // CustomNPCs takes priority due to QuestTitle
      expect(result?.metadata.sourceFormat).toBe('CustomNPCs');
    });
  });
});

describe('converter edge cases', () => {
  it('should handle null values in tasks', () => {
    const input = {
      QuestTitle: 'Null Task Quest',
      Tasks: [
        { Type: null, Target: null, Amount: null }
      ]
    };
    
    // Should not throw
    expect(() => convertCustomNPCsQuest(input)).not.toThrow();
  });

  it('should handle undefined task properties', () => {
    const input = {
      QuestTitle: 'Undefined Props Quest',
      Tasks: [
        { Type: 'kill' } // Missing Target and Amount
      ]
    };
    
    const result = convertCustomNPCsQuest(input);
    
    const objective = result.nodes.find(n => n.type === 'objective');
    expect(objective?.data.config.target).toBe('unknown');
    expect(objective?.data.config.count).toBe(1);
  });

  it('should generate unique node IDs', () => {
    const input = {
      QuestTitle: 'Unique ID Quest',
      Tasks: [
        { Type: 'dialog', Target: 'npc1' },
        { Type: 'dialog', Target: 'npc2' }
      ]
    };
    
    const result = convertCustomNPCsQuest(input);
    
    const nodeIds = result.nodes.map(n => n.id);
    const uniqueIds = new Set(nodeIds);
    
    expect(uniqueIds.size).toBe(nodeIds.length);
  });

  it('should position nodes with proper x offset', () => {
    const input = {
      QuestTitle: 'Positioned Quest',
      Tasks: [
        { Type: 'dialog', Target: 'npc1' },
        { Type: 'dialog', Target: 'npc2' },
        { Type: 'dialog', Target: 'npc3' }
      ]
    };
    
    const result = convertCustomNPCsQuest(input);
    
    const objectives = result.nodes.filter(n => n.type === 'objective');
    
    // Each objective should have increasing x position
    for (let i = 1; i < objectives.length; i++) {
      expect(objectives[i].position.x).toBeGreaterThan(objectives[i - 1].position.x);
    }
  });
});
