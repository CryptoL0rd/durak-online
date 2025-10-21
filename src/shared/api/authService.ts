// Authentication service with token management
import { apiClient, configureApiClient, getApiConfig, updateAuthHeader, clearAuthHeader } from './apiClient';
import { ApiResponse } from './schema';

export interface User {
  id: string;
  username: string;
  email?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  tokens?: AuthTokens;
  error?: string;
}

// Token storage utilities
const TOKEN_STORAGE_KEY = 'durak_auth_tokens';
const USER_STORAGE_KEY = 'durak_user_data';

const tokenStorage = {
  get(): AuthTokens | null {
    try {
      const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  },

  set(tokens: AuthTokens): void {
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
    } catch (error) {
      console.error('Failed to store tokens:', error);
    }
  },

  clear(): void {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  },

  isExpired(): boolean {
    const tokens = this.get();
    if (!tokens) return true;

    const now = Date.now() / 1000;
    return tokens.expiresIn <= now;
  },
};

// User data storage utilities
const userStorage = {
  get(): User | null {
    try {
      const stored = localStorage.getItem(USER_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  },

  set(user: User): void {
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to store user data:', error);
    }
  },
};

// Authentication service
export const authService = {
  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<{ user: User; tokens: AuthTokens }>('/auth/login', credentials);

      if (response.success && response.data) {
        const { user, tokens } = response.data;

        // Store tokens and user data
        tokenStorage.set(tokens);
        userStorage.set(user);

        // Update API client with auth header
        this.updateApiAuthHeader(tokens.accessToken);

        return { success: true, user, tokens };
      } else {
        return { success: false, error: response.error || 'Login failed' };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed'
      };
    }
  },

  // Register new user
  async register(userData: RegisterData): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<{ user: User; tokens: AuthTokens }>('/auth/register', userData);

      if (response.success && response.data) {
        const { user, tokens } = response.data;

        // Store tokens and user data
        tokenStorage.set(tokens);
        userStorage.set(user);

        // Update API client with auth header
        this.updateApiAuthHeader(tokens.accessToken);

        return { success: true, user, tokens };
      } else {
        return { success: false, error: response.error || 'Registration failed' };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Registration failed'
      };
    }
  },

  // Logout user
  async logout(): Promise<AuthResponse> {
    try {
      const tokens = tokenStorage.get();

      if (tokens) {
        // Call logout endpoint
        await apiClient.post('/auth/logout', { refreshToken: tokens.refreshToken });
      }

      // Clear local storage
      tokenStorage.clear();

      // Clear API auth header
      this.clearApiAuthHeader();

      return { success: true };
    } catch (error) {
      // Even if logout request fails, clear local data
      tokenStorage.clear();
      this.clearApiAuthHeader();

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Logout failed'
      };
    }
  },

  // Refresh access token
  async refreshToken(): Promise<AuthResponse> {
    try {
      const tokens = tokenStorage.get();

      if (!tokens) {
        return { success: false, error: 'No refresh token available' };
      }

      const response = await apiClient.post<{ tokens: AuthTokens }>('/auth/refresh', {
        refreshToken: tokens.refreshToken
      });

      if (response.success && response.data) {
        const newTokens = response.data.tokens;

        // Update stored tokens
        tokenStorage.set(newTokens);

        // Update API client with new auth header
        this.updateApiAuthHeader(newTokens.accessToken);

        return { success: true, tokens: newTokens };
      } else {
        // Refresh failed, logout user
        this.logout();
        return { success: false, error: response.error || 'Token refresh failed' };
      }
    } catch (error) {
      // Refresh failed, logout user
      this.logout();
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Token refresh failed'
      };
    }
  },

  // Get current user
  getCurrentUser(): User | null {
    return userStorage.get();
  },

  // Get current tokens
  getTokens(): AuthTokens | null {
    return tokenStorage.get();
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const tokens = tokenStorage.get();
    return tokens !== null && !tokenStorage.isExpired();
  },

  // Update API client auth headers (for mock auth system)
  updateApiAuthHeader(accessToken: string, user?: User): void {
    // For mock auth, we use custom headers
    const headers: Record<string, string> = {
      'x-user-id': user?.id || 'mock-user-id',
      'x-display-name': user?.username || 'Mock User',
    };

    if (user?.email) {
      headers['x-user-email'] = user.email;
    }

    configureApiClient({ headers });
  },

  // Clear API client auth headers
  clearApiAuthHeader(): void {
    clearAuthHeader();
    // Also clear mock auth headers
    configureApiClient({
      headers: {
        'x-user-id': '',
        'x-display-name': '',
        'x-user-email': '',
      },
    });
  },

  // Initialize auth state on app start
  initialize(): void {
    const tokens = tokenStorage.get();

    if (tokens && !tokenStorage.isExpired()) {
      // Update API client with stored auth header
      this.updateApiAuthHeader(tokens.accessToken);
    } else if (tokens && tokenStorage.isExpired()) {
      // Tokens expired, try to refresh
      this.refreshToken();
    } else {
      // For development, set up mock user if no tokens exist
      this.setupMockUser();
    }
  },

  // Setup mock user for development/testing
  setupMockUser(): void {
    const mockUser: User = {
      id: 'dev-user-123',
      username: 'DevUser',
      email: 'dev@example.com',
    };

    // Store mock user data
    userStorage.set(mockUser);

    // Update API client with mock auth headers
    this.updateApiAuthHeader('mock-token', mockUser);

    console.log('Mock user initialized for development');
  },
};