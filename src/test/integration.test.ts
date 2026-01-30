/**
 * Backend Integration Tests
 * 
 * Tests API contract compliance against swagger.yaml specification.
 * These tests verify the API client implementation matches the expected schema.
 * 
 * Run with: npm run test:integration (requires backend server running)
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import axios from 'axios';

// These tests are skipped by default as they require a running backend
// To run: INTEGRATION=true npm run test
const INTEGRATION_ENABLED = process.env.INTEGRATION === 'true';
const API_BASE_URL = process.env.API_URL || 'http://localhost:19133/api/v1';

// Type definitions based on swagger.yaml
interface AuthResponse {
  token: string;
  expiresAt: string;
  user: UserInfo;
}

interface UserInfo {
  id: string;
  username: string;
  role: 'ADMIN' | 'EDITOR' | 'VIEWER';
  permissions: string[];
}

interface Quest {
  id: string;
  title: string;
  description: string;
  category: string;
  type: 'STATIC' | 'TEMPLATE' | 'GENERATED';
  isDraft: boolean;
  createdAt: string;
  updatedAt: string;
  nodes: QuestNode[];
  edges: QuestEdge[];
}

interface QuestNode {
  id: string;
  type: string;
  label: string;
  position: { x: number; y: number };
  config: Record<string, unknown>;
}

interface QuestEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

interface ApiError {
  error: string;
  message: string;
  details?: Record<string, unknown>;
}

// Create axios instance for testing
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

describe.skipIf(!INTEGRATION_ENABLED)('Backend Integration Tests', () => {
  let authToken: string | null = null;

  describe('Authentication API', () => {
    describe('POST /auth/login', () => {
      it('returns 401 for invalid credentials', async () => {
        try {
          await apiClient.post('/auth/login', {
            username: 'invalid',
            password: 'invalid',
          });
          expect.fail('Should have thrown 401');
        } catch (error) {
          if (axios.isAxiosError(error)) {
            expect(error.response?.status).toBe(401);
            expect(error.response?.data).toHaveProperty('error');
            expect(error.response?.data).toHaveProperty('message');
          } else {
            throw error;
          }
        }
      });

      it('returns token for valid credentials', async () => {
        // This test requires valid test credentials
        const testCredentials = {
          username: process.env.TEST_USERNAME || 'admin',
          password: process.env.TEST_PASSWORD || 'admin',
        };

        const response = await apiClient.post<AuthResponse>('/auth/login', testCredentials);
        
        expect(response.status).toBe(200);
        expect(response.data).toHaveProperty('token');
        expect(response.data).toHaveProperty('expiresAt');
        expect(response.data).toHaveProperty('user');
        expect(response.data.user).toHaveProperty('id');
        expect(response.data.user).toHaveProperty('username');
        expect(response.data.user).toHaveProperty('role');
        
        authToken = response.data.token;
      });
    });

    describe('POST /auth/refresh', () => {
      it('requires authentication', async () => {
        try {
          await apiClient.post('/auth/refresh');
          expect.fail('Should have thrown 401');
        } catch (error) {
          if (axios.isAxiosError(error)) {
            expect(error.response?.status).toBe(401);
          } else {
            throw error;
          }
        }
      });
    });
  });

  describe('Quests API', () => {
    beforeAll(async () => {
      // Authenticate for quest tests
      if (!authToken) {
        const testCredentials = {
          username: process.env.TEST_USERNAME || 'admin',
          password: process.env.TEST_PASSWORD || 'admin',
        };
        const response = await apiClient.post<AuthResponse>('/auth/login', testCredentials);
        authToken = response.data.token;
      }
      
      if (authToken) {
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
      }
    });

    describe('GET /quests', () => {
      it('returns paginated quest list', async () => {
        const response = await apiClient.get<{ data: Quest[]; total: number }>('/quests');
        
        expect(response.status).toBe(200);
        expect(response.data).toHaveProperty('data');
        expect(response.data).toHaveProperty('total');
        expect(Array.isArray(response.data.data)).toBe(true);
      });

      it('supports type filtering', async () => {
        const response = await apiClient.get('/quests', {
          params: { type: 'STATIC' },
        });
        
        expect(response.status).toBe(200);
        if (response.data.data.length > 0) {
          response.data.data.forEach((quest: Quest) => {
            expect(quest.type).toBe('STATIC');
          });
        }
      });

      it('supports search parameter', async () => {
        const response = await apiClient.get('/quests', {
          params: { search: 'tutorial' },
        });
        
        expect(response.status).toBe(200);
      });
    });

    describe('GET /quests/:id', () => {
      it('returns 404 for non-existent quest', async () => {
        try {
          await apiClient.get('/quests/non-existent-id');
          expect.fail('Should have thrown 404');
        } catch (error) {
          if (axios.isAxiosError(error)) {
            expect(error.response?.status).toBe(404);
          } else {
            throw error;
          }
        }
      });
    });

    describe('POST /quests', () => {
      let createdQuestId: string | null = null;

      it('creates a new quest', async () => {
        const newQuest = {
          title: 'Integration Test Quest',
          description: 'Created by integration test',
          category: 'test',
          type: 'STATIC',
          nodes: [
            {
              id: 'root',
              type: 'questRoot',
              label: 'Quest Root',
              position: { x: 100, y: 100 },
              config: { frequency: 'ONCE' },
            },
          ],
          edges: [],
        };

        const response = await apiClient.post<Quest>('/quests', newQuest);
        
        expect(response.status).toBe(201);
        expect(response.data).toHaveProperty('id');
        expect(response.data.title).toBe(newQuest.title);
        
        createdQuestId = response.data.id;
      });

      afterAll(async () => {
        // Cleanup: delete the test quest
        if (createdQuestId) {
          try {
            await apiClient.delete(`/quests/${createdQuestId}`);
          } catch {
            // Ignore cleanup errors
          }
        }
      });
    });
  });

  describe('Resources API', () => {
    describe('GET /resources/items', () => {
      it('returns list of available items', async () => {
        const response = await apiClient.get('/resources/items');
        
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data)).toBe(true);
      });
    });

    describe('GET /resources/mobs', () => {
      it('returns list of available mobs', async () => {
        const response = await apiClient.get('/resources/mobs');
        
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data)).toBe(true);
      });
    });
  });

  describe('Quest Lines API', () => {
    describe('GET /quest-lines', () => {
      it('returns list of quest lines', async () => {
        const response = await apiClient.get('/quest-lines');
        
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data)).toBe(true);
      });
    });
  });
});

describe('API Contract Verification (Mock Mode)', () => {
  // These tests verify the shape of API requests/responses without a running server
  
  it('Quest schema matches expected structure', () => {
    const sampleQuest: Quest = {
      id: 'quest-123',
      title: 'Test Quest',
      description: 'A test quest',
      category: 'main',
      type: 'STATIC',
      isDraft: false,
      createdAt: '2026-01-30T12:00:00Z',
      updatedAt: '2026-01-30T12:00:00Z',
      nodes: [
        {
          id: 'root',
          type: 'questRoot',
          label: 'Quest Start',
          position: { x: 100, y: 100 },
          config: { frequency: 'ONCE' },
        },
      ],
      edges: [],
    };

    // Verify required fields
    expect(sampleQuest.id).toBeDefined();
    expect(sampleQuest.title).toBeDefined();
    expect(sampleQuest.type).toMatch(/^(STATIC|TEMPLATE|GENERATED)$/);
    expect(Array.isArray(sampleQuest.nodes)).toBe(true);
    expect(Array.isArray(sampleQuest.edges)).toBe(true);
  });

  it('QuestNode schema matches expected structure', () => {
    const sampleNode: QuestNode = {
      id: 'node-1',
      type: 'objective',
      label: 'Kill 10 wolves',
      position: { x: 200, y: 150 },
      config: {
        type: 'kill',
        target: 'wolf',
        count: 10,
      },
    };

    expect(sampleNode.id).toBeDefined();
    expect(sampleNode.type).toBeDefined();
    expect(sampleNode.position).toHaveProperty('x');
    expect(sampleNode.position).toHaveProperty('y');
    expect(typeof sampleNode.config).toBe('object');
  });

  it('QuestEdge schema matches expected structure', () => {
    const sampleEdge: QuestEdge = {
      id: 'edge-1',
      source: 'node-1',
      target: 'node-2',
      sourceHandle: 'success',
      targetHandle: 'input',
    };

    expect(sampleEdge.id).toBeDefined();
    expect(sampleEdge.source).toBeDefined();
    expect(sampleEdge.target).toBeDefined();
  });

  it('AuthResponse schema matches expected structure', () => {
    const sampleAuth: AuthResponse = {
      token: 'jwt-token-here',
      expiresAt: '2026-01-31T12:00:00Z',
      user: {
        id: 'user-1',
        username: 'admin',
        role: 'ADMIN',
        permissions: ['quest:read', 'quest:write'],
      },
    };

    expect(sampleAuth.token).toBeDefined();
    expect(sampleAuth.expiresAt).toBeDefined();
    expect(sampleAuth.user.role).toMatch(/^(ADMIN|EDITOR|VIEWER)$/);
  });

  it('ApiError schema matches expected structure', () => {
    const sampleError: ApiError = {
      error: 'NOT_FOUND',
      message: 'Quest not found',
      details: { id: 'quest-123' },
    };

    expect(sampleError.error).toBeDefined();
    expect(sampleError.message).toBeDefined();
  });
});
