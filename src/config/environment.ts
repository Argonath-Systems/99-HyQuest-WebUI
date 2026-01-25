/**
 * Environment configuration for HyQuestUI
 * Supports both public (mock) and private (server) deployment modes
 */

export type DeploymentMode = 'public' | 'private';

export const ENV = {
  // Deployment mode
  DEPLOYMENT_MODE: (import.meta.env.VITE_DEPLOYMENT_MODE || 'public') as DeploymentMode,
  
  // API configuration
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:19133/api/v1',
  
  // Default credentials (development only)
  DEFAULT_USERNAME: import.meta.env.VITE_DEFAULT_USERNAME || 'admin',
  DEFAULT_PASSWORD: import.meta.env.VITE_DEFAULT_PASSWORD || 'demo',
  
  // Application
  APP_NAME: import.meta.env.VITE_APP_NAME || 'The King\'s Canvas',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  
  // Feature flags
  ENABLE_DEBUG: import.meta.env.VITE_ENABLE_DEBUG === 'true',
  SHOW_MODE_INDICATOR: import.meta.env.VITE_SHOW_MODE_INDICATOR !== 'false',
} as const;

export const isPublicMode = () => ENV.DEPLOYMENT_MODE === 'public';
export const isPrivateMode = () => ENV.DEPLOYMENT_MODE === 'private';
