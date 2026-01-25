/**
 * Mock API service for public deployment mode
 * Simulates server responses without requiring a real Hytale server
 */

import type { 
  QuestDefinition, 
  QuestSummary,
  QuestTemplate,
  QuestVersion,
  GraphNode,
} from './generated';
import { QuestSummaryTypeEnum } from './generated';

// In-memory storage for public mode
const mockQuests: Map<string, QuestDefinition> = new Map();
const mockTemplates: Map<string, QuestTemplate> = new Map();
let mockToken: string | null = null;
let nextQuestId = 1;
let nextTemplateId = 1;

// Initialize with sample data
const initializeMockData = () => {
  const sampleQuest: QuestDefinition = {
    id: 'quest_sample_1',
    nodes: [
      {
        id: 'root',
        type: 'questRoot',
        position: { x: 250, y: 100 },
        data: { 
          label: 'Sample Quest',
          config: { frequency: 'ONCE', cooldown: 0 }
        },
      } as GraphNode,
      {
        id: 'stage_1',
        type: 'stage',
        position: { x: 250, y: 250 },
        data: {
          label: 'First Stage',
          config: { description: 'Complete the first objective' }
        },
      } as GraphNode,
    ],
    edges: [
      {
        id: 'edge_1',
        source: 'root',
        target: 'stage_1',
        type: 'smoothstep',
      },
    ],
    metadata: {
      title: 'Sample Quest',
      description: 'A sample quest to demonstrate the editor',
      type: 'STATIC',
      category: 'MAIN',
      isDraft: false,
      tags: ['tutorial', 'sample'],
      minLevel: 1,
      maxLevel: 10,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  };

  mockQuests.set(sampleQuest.id!, sampleQuest);
};

initializeMockData();

/**
 * Mock API client that simulates server behavior
 */
export const mockApiClient = {
  // Authentication
  async login(username: string, password: string) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // In public mode, accept any credentials
    if (username && password) {
      mockToken = `mock_token_${Date.now()}`;
      return {
        data: {
          token: mockToken,
          user: { id: '1', username, role: 'ADMIN' },
        },
      };
    }
    
    throw new Error('Invalid credentials');
  },

  async logout() {
    await new Promise(resolve => setTimeout(resolve, 200));
    mockToken = null;
    return { data: { success: true } };
  },

  // Quest CRUD
  async getQuests(params?: { 
    page?: number; 
    limit?: number; 
    search?: string;
    type?: string;
    status?: string;
  }) {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    let quests = Array.from(mockQuests.values());
    
    // Filter by search
    if (params?.search) {
      const search = params.search.toLowerCase();
      quests = quests.filter(q => 
        q.metadata?.title?.toLowerCase().includes(search) ||
        q.metadata?.description?.toLowerCase().includes(search)
      );
    }
    
    // Filter by type
    if (params?.type && params.type !== 'ALL') {
      quests = quests.filter(q => q.metadata?.type === params.type);
    }
    
    // Pagination
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const start = (page - 1) * limit;
    const end = start + limit;
    
    const summaries: QuestSummary[] = quests.map(q => ({
      id: q.id!,
      title: q.metadata?.title || 'Untitled',
      category: q.metadata?.category as string,
      type: q.metadata?.type as QuestSummaryTypeEnum,
      createdAt: q.metadata?.createdAt,
      updatedAt: q.metadata?.updatedAt,
    }));
    
    return {
      data: {
        quests: summaries.slice(start, end),
        total: quests.length,
        page,
        limit,
      },
    };
  },

  async getQuest(id: string) {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const quest = mockQuests.get(id);
    if (!quest) {
      throw new Error('Quest not found');
    }
    
    return { data: quest };
  },

  async createQuest(data: { id: string; title: string; type: string }) {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const quest: QuestDefinition = {
      id: data.id || `quest_${nextQuestId++}`,
      nodes: [{
        id: 'root',
        type: 'questRoot',
        position: { x: 250, y: 100 },
        data: { label: data.title, config: { frequency: 'ONCE', cooldown: 0 } },
      } as GraphNode],
      edges: [],
      metadata: {
        title: data.title,
        description: '',
        type: data.type,
        category: '',
        isDraft: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    };
    
    mockQuests.set(quest.id!, quest);
    return { data: quest };
  },

  async updateQuest(id: string, quest: QuestDefinition) {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    if (!mockQuests.has(id)) {
      throw new Error('Quest not found');
    }
    
    const updated = {
      ...quest,
      metadata: {
        ...quest.metadata,
        updatedAt: new Date().toISOString(),
      },
    };
    
    mockQuests.set(id, updated);
    return { data: updated };
  },

  async deleteQuest(id: string) {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    if (!mockQuests.has(id)) {
      throw new Error('Quest not found');
    }
    
    mockQuests.delete(id);
    return { data: { success: true } };
  },

  // Templates
  async getTemplates() {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      data: {
        templates: Array.from(mockTemplates.values()),
        total: mockTemplates.size,
      },
    };
  },

  async createTemplate(data: { name: string; description: string; questId: string }) {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const quest = mockQuests.get(data.questId);
    if (!quest) {
      throw new Error('Quest not found');
    }
    
    const template: QuestTemplate = {
      id: `template_${nextTemplateId++}`,
      name: data.name,
      description: data.description,
      definition: quest,
      createdAt: new Date().toISOString(),
    };
    
    mockTemplates.set(template.id!, template);
    return { data: template };
  },

  async deleteTemplate(id: string) {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    if (!mockTemplates.has(id)) {
      throw new Error('Template not found');
    }
    
    mockTemplates.delete(id);
    return { data: { success: true } };
  },

  // Analytics
  async getAnalytics(questId: string) {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Return mock analytics data
    return { 
      data: {
        questId,
        completionRate: 0.65 + Math.random() * 0.3,
        averageDuration: Math.floor(Math.random() * 3600) + 600
      } 
    };
  },

  // Resources (Items, Mobs, Objects, Blocks)
  async getResources(type: 'items' | 'mobs' | 'objects' | 'blocks') {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    let resources = [];
    switch (type) {
      case 'items':
        resources = [
          { id: 'stone', name: 'Stone' },
          { id: 'wood', name: 'Wood' },
          { id: 'iron_ore', name: 'Iron Ore' },
          { id: 'gold_coin', name: 'Gold Coin' },
          { id: 'sword_iron', name: 'Iron Sword' },
          { id: 'potion_health', name: 'Health Potion' }
        ];
        break;
      case 'mobs':
        resources = [
          { id: 'skeleton', name: 'Skeleton' },
          { id: 'zombie', name: 'Zombie' },
          { id: 'wolf', name: 'Wolf' },
          { id: 'bear', name: 'Bear' },
          { id: 'goblin', name: 'Goblin' },
          { id: 'fen_stalker', name: 'Fen Stalker' }
        ];
        break;
      case 'objects':
        resources = [
          { id: 'chest', name: 'Chest' },
          { id: 'door', name: 'Door' },
          { id: 'lever', name: 'Lever' },
          { id: 'campfire', name: 'Campfire' },
          { id: 'sign', name: 'Sign' }
        ];
        break;
      case 'blocks':
        resources = [
          { id: 'grass', name: 'Grass Block' },
          { id: 'dirt', name: 'Dirt' },
          { id: 'stone_brick', name: 'Stone Brick' },
          { id: 'sand', name: 'Sand' },
          { id: 'log_oak', name: 'Oak Log' }
        ];
        break;
    }
    
    return { data: resources };
  },

  // Versions
  async getVersions(questId: string) {
    await new Promise(resolve => setTimeout(resolve, 300));
    console.log('Getting versions for quest:', questId);
    
    const versions: QuestVersion[] = [
      {
        version: '1',
        author: 'admin',
        timestamp: new Date(Date.now() - 86400000 * 7).toISOString(),
        changeDescription: 'Initial version',
      },
      {
        version: '2',
        author: 'admin',
        timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
        changeDescription: 'Added reward stage',
      },
      {
        version: '3',
        author: 'admin',
        timestamp: new Date().toISOString(),
        changeDescription: 'Current version',
      },
    ];
    
    return { data: { versions, total: versions.length } };
  },

  // Simulation
  async simulateQuest(questId: string, playerId: string) {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      data: {
        success: true,
        playerId,
        questId,
        result: 'COMPLETED',
        steps: [
          { nodeId: 'root', status: 'COMPLETED', duration: 0 },
          { nodeId: 'stage_1', status: 'COMPLETED', duration: 120 },
          { nodeId: 'objective_1', status: 'COMPLETED', duration: 300 },
        ],
      },
    };
  },
};
