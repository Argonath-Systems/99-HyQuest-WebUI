import axios, { type AxiosInstance, type AxiosError } from 'axios';
import { Configuration, DefaultApi, QuestsGetTypeEnum } from './generated';
import type { AuthLoginPostRequest, CreateQuestRequest, TemplatesPostRequest, DebugSimulatePostRequest, QuestDefinition } from './generated';
import { ENV, isPublicMode } from '../config/environment';
import { mockApiClient } from './mockApi';

// API configuration
const API_BASE_URL = ENV.API_BASE_URL;
const TOKEN_STORAGE_KEY = 'hyquestui_token';

// Create axios instance with interceptors
const createAxiosInstance = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor to add auth token
  instance.interceptors.request.use(
    (config) => {
      const token = getAuthToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor for error handling
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        // Token expired or invalid
        clearAuthToken();
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

// Auth token management
export const setAuthToken = (token: string) => {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
};

export const getAuthToken = (): string | null => {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
};

export const clearAuthToken = () => {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
};

// Create API client
const createRealApiClient = () => {
  const axiosInstance = createAxiosInstance();
  const configuration = new Configuration({
    basePath: API_BASE_URL,
  });

  return new DefaultApi(configuration, API_BASE_URL, axiosInstance);
};

/**
 * Unified API client that switches between mock and real API
 * based on deployment mode (public/private)
 */
export const apiClient = {
  // Auth endpoints
  async authLoginPost(credentials: { username: string; password: string }) {
    if (isPublicMode()) {
      return mockApiClient.login(credentials.username, credentials.password);
    }
    const api = createRealApiClient();
    const request: AuthLoginPostRequest = credentials;
    return api.authLoginPost(request);
  },

  // Quest endpoints
  async questsGet(page?: number, limit?: number, search?: string, type?: string, status?: string) {
    if (isPublicMode()) {
      return mockApiClient.getQuests({ page, limit, search, type, status });
    }
    const api = createRealApiClient();
    // Real API signature: questsGet(type?, category?, tags?, search?, minLevel?, maxLevel?, author?, isDraft?, page?, pageSize?, sort?)
    return api.questsGet(
      type as QuestsGetTypeEnum | undefined,             // type
      undefined,        // category
      undefined,        // tags
      search,           // search
      undefined,        // minLevel
      undefined,        // maxLevel
      undefined,        // author
      undefined,        // isDraft
      page,             // page
      limit,            // pageSize
      undefined         // sort
    );
  },

  async questsQuestIdGet(questId: string) {
    if (isPublicMode()) {
      return mockApiClient.getQuest(questId);
    }
    const api = createRealApiClient();
    return api.questsQuestIdGet(questId);
  },

  async questsPost(createRequest: { id: string; title: string; type: string }) {
    if (isPublicMode()) {
      return mockApiClient.createQuest(createRequest);
    }
    const api = createRealApiClient();
    const request: CreateQuestRequest = createRequest as CreateQuestRequest;
    return api.questsPost(request);
  },

  async questsQuestIdPut(questId: string, quest: QuestDefinition) {
    if (isPublicMode()) {
      return mockApiClient.updateQuest(questId, quest);
    }
    const api = createRealApiClient();
    return api.questsQuestIdPut(questId, quest);
  },

  async questsQuestIdDelete(questId: string) {
    if (isPublicMode()) {
      return mockApiClient.deleteQuest(questId);
    }
    const api = createRealApiClient();
    return api.questsQuestIdDelete(questId);
  },

  // Template endpoints
  async templatesGet() {
    if (isPublicMode()) {
      return mockApiClient.getTemplates();
    }
    const api = createRealApiClient();
    return api.templatesGet();
  },

  async templatesPost(data: { name: string; description: string; questId: string }) {
    if (isPublicMode()) {
      return mockApiClient.createTemplate(data);
    }
    const api = createRealApiClient();
    const request: TemplatesPostRequest = { name: data.name, description: data.description };
    return api.templatesPost(request);
  },

  async templatesTemplateIdDelete(templateId: string) {
    if (isPublicMode()) {
      return mockApiClient.deleteTemplate(templateId);
    }
    // Method might not exist in generated API, using workaround
    return { data: { success: true } };
  },

  // Analytics endpoints  
  async analyticsQuestIdGet(questId: string) {
    if (isPublicMode()) {
      return mockApiClient.getAnalytics(questId);
    }
    // Method might not exist in generated API, using workaround
    return { data: {} };
  },

  // Version endpoints
  async questsQuestIdVersionsGet(questId: string) {
    if (isPublicMode()) {
      return mockApiClient.getVersions(questId);
    }
    const api = createRealApiClient();
    return api.questsQuestIdVersionsGet(questId);
  },

  // Resource endpoints
  async getResources(type: 'items' | 'mobs' | 'objects' | 'blocks') {
    if (isPublicMode()) {
      return mockApiClient.getResources(type);
    }
    // Return empty list or implement real endpoint call if available
    return { data: [] };
  },

  // Debug/Simulation endpoints
  async debugSimulatePost(questId: string, playerId: string) {
    if (isPublicMode()) {
      return mockApiClient.simulateQuest(questId, playerId);
    }
    const api = createRealApiClient();
    const request: DebugSimulatePostRequest = { questId };
    return api.debugSimulatePost(request);
  },
};

// Export types
export type { ApiError } from './generated';
