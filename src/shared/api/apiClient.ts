import { ApiResponse } from '../../lib/api'; // Adjusted path
import { UserProfile } from '../../entities/user-profile/lib/types'; // Adjusted path
import { LobbyListItem, LobbyId, LobbyStatus } from '../../entities/lobby/lib/types'; // Adjusted path
import { ChatMessage } from '../../entities/chat/lib/types'; // Adjusted path
// Import webSocketService and its types from the dedicated websocket module
import { webSocketService, WebSocketEventHandlers } from './websocket';

export class ApiClientError extends Error { // Export ApiClientError
  constructor(message: string) {
    super(message);
    this.name = 'ApiClientError';
  }
}

const apiUtils = {
  constructUrl: (baseUrl: string, endpoint: string, params?: Record<string, any>) => {
    const url = new URL(endpoint, baseUrl);
    if (params) {
      Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));
    }
    return url.toString();
  },
};

// Mock API client methods
const apiClient = {
  get: async <T>(url: string, config?: { params?: Record<string, any>; headers?: Record<string, string>; }): Promise<ApiResponse<T>> => {
    console.log(`Mock API GET: ${url}`, config);
    await new Promise(resolve => setTimeout(resolve, 50));
    if (url.includes('/users/profile')) return { success: true, data: {} as T, error: null } as ApiResponse<T>;
    if (url.includes('/lobbies')) return { success: true, data: [] as T, error: null } as ApiResponse<T>;
    return { success: false, error: 'Not Found', data: null } as ApiResponse<T>;
  },
  post: async <T>(url: string, data?: any, config?: { headers?: Record<string, string>; }): Promise<ApiResponse<T>> => {
    console.log(`Mock API POST: ${url}`, data, config);
    await new Promise(resolve => setTimeout(resolve, 50));
    if (url.endsWith('/lobbies')) return { success: true, data: { id: 'mock-lobby-id', ...data } as T, error: null } as ApiResponse<T>;
    return { success: false, error: 'Bad Request', data: null } as ApiResponse<T>;
  },
  put: async <T>(url: string, data?: any, config?: { headers?: Record<string, string>; }): Promise<ApiResponse<T>> => {
    console.log(`Mock API PUT: ${url}`, data, config);
    await new Promise(resolve => setTimeout(resolve, 50));
    return { success: true, data: {} as T, error: null } as ApiResponse<T>;
  },
  delete: async <T>(url: string, config?: { headers?: Record<string, string>; }): Promise<ApiResponse<T>> => {
    console.log(`Mock API DELETE: ${url}`, config);
    await new Promise(resolve => setTimeout(resolve, 50));
    return { success: true, data: {} as T, error: null } as ApiResponse<T>;
  },
  patch: async <T>(url: string, data?: any, config?: { headers?: Record<string, string>; }): Promise<ApiResponse<T>> => {
    console.log(`Mock API PATCH: ${url}`, data, config);
    await new Promise(resolve => setTimeout(resolve, 50));
    return { success: true, data: {} as T, error: null } as ApiResponse<T>;
  },
  upload: async <T>(url: string, file: File, config?: { headers?: Record<string, string>; }): Promise<ApiResponse<T>> => {
    console.log(`Mock API UPLOAD: ${url}`, file, config);
    await new Promise(resolve => setTimeout(resolve, 100));
    return { success: true, data: { avatar_url: `/avatars/${file.name}.png` } as T, error: null } as ApiResponse<T>;
  }
};

export function configureApiClient(config?: { headers?: Record<string, string> }) {
  console.log('API Client configured:', config);
  if (config?.headers) {
    const token = config.headers.Authorization;
    if (token) {
      // webSocketService.connect('ws://localhost:8080', [token]); // Connect to WebSocket if token is available
    }
  }
}

export function getApiConfig() {
  return {
    headers: {
      'Content-Type': 'application/json',
    },
  };
}

export function updateAuthHeader(token: string) {
  console.log('Updating auth header with token:', token);
}

export function clearAuthHeader() {
  console.log('Clearing auth header');
}

export { apiClient };
