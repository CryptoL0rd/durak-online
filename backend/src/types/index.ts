/**
 * Backend API types and interfaces for Durak Online
 * Shared types between frontend and backend
 */

// =============================================================================
// LOBBY TYPES (copied from frontend for backend use)
// =============================================================================

// Lobby status enumeration
export enum LobbyStatus {
  WAITING = 'WAITING',
  IN_GAME = 'IN_GAME',
  FINISHED = 'FINISHED',
  CLOSED = 'CLOSED'
}

// Game settings interface
export interface GameSettings {
  deck_size: number;
  attack_limit: number;
  allow_surrender: boolean;
}

// Lobby entity interface
export interface Lobby {
  lobby_id: string;
  name: string;
  password?: string; // Hashed password for private lobbies
  capacity: number;
  status: LobbyStatus;
  current_players: number;
  created_at: string;
  updated_at: string;
  created_by: string;
  game_settings: GameSettings;
}

// Lobby creation payload interface
export interface CreateLobbyPayload {
  name: string;
  password?: string; // Plain password that will be hashed
  capacity: number;
  game_settings?: Partial<GameSettings>;
}

// Lobby join payload interface
export interface JoinLobbyPayload {
  lobby_id: string;
  password?: string; // Plain password for verification
}

// Player information in lobby context
export interface LobbyPlayer {
  user_id: string;
  display_name: string;
  avatar_id?: string;
  is_ready: boolean;
  joined_at: string;
}

// Lobby with players information
export interface LobbyWithPlayers extends Lobby {
  players: LobbyPlayer[];
}

// =============================================================================
// CHAT TYPES (copied from frontend for backend use)
// =============================================================================

// Message types
export type MessageTypeValue = 'TEXT' | 'EMOJI' | 'SYSTEM' | 'GAME_ACTION' | 'IMAGE' | 'FILE';
export const MessageType = {
  TEXT: 'TEXT' as const,
  EMOJI: 'EMOJI' as const,
  SYSTEM: 'SYSTEM' as const,
  GAME_ACTION: 'GAME_ACTION' as const,
  IMAGE: 'IMAGE' as const,
  FILE: 'FILE' as const,
};

// Message status
export type MessageStatusValue = 'SENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
export const MessageStatus = {
  SENDING: 'SENDING' as const,
  SENT: 'SENT' as const,
  DELIVERED: 'DELIVERED' as const,
  READ: 'READ' as const,
  FAILED: 'FAILED' as const,
};

// Chat message entity
export interface ChatMessage {
  message_id: string;
  lobby_id: string;
  user_id: string;
  display_name: string;
  avatar_id?: string;
  content: string;
  message_type: MessageTypeValue;
  timestamp: string;
  edited_at?: string;
  status: MessageStatusValue;
  reply_to_id?: string; // For threaded conversations
  reactions: Array<{
    emoji: string;
    user_id: string;
    display_name: string;
    timestamp: string;
  }>;
  metadata?: {
    // For IMAGE messages
    image_url?: string;
    image_width?: number;
    image_height?: number;

    // For FILE messages
    file_name?: string;
    file_size?: number;
    file_type?: string;
    file_url?: string;

    // For SYSTEM messages
    system_type?: 'user_joined' | 'user_left' | 'game_started' | 'game_ended' | 'settings_changed';

    // For GAME_ACTION messages
    action_type?: string;
    action_data?: any;
  };
}

// Send message payload
export interface SendMessagePayload {
  lobby_id: string;
  content: string;
  message_type?: MessageTypeValue;
  reply_to_id?: string;
  metadata?: Record<string, any>;
}

// =============================================================================
// USER PROFILE TYPES (copied from frontend for backend use)
// =============================================================================

// User preferences interface
export interface UserPreferences {
  theme?: 'light' | 'dark' | 'auto';
  sound_enabled?: boolean;
  music_enabled?: boolean;
  notification_enabled?: boolean;
  language?: string;
  auto_ready?: boolean;
}

// User Profile entity interface
export interface UserProfile {
  user_id: string;
  display_name: string;
  avatar_id?: string;
  email?: string;
  created_at: string;
  last_seen: string;
  is_online: boolean;
  preferences: UserPreferences;
}

// User Profile update payload interface
export interface UpdateUserProfilePayload {
  display_name?: string;
  avatar_id?: string;
  email?: string;
  preferences?: Partial<UserPreferences>;
}

// =============================================================================
// ADDITIONAL BACKEND-SPECIFIC TYPES
// =============================================================================

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    field?: string;
  };
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
  };
}

// WebSocket message type
export interface WebSocketMessage {
  type: string;
  payload: any;
  timestamp: string;
  userId?: string;
}

// Lobby search and filtering
export interface LobbySearchFilters {
  capacity?: {
    min?: number;
    max?: number;
  };
  status?: string[];
  isPrivate?: boolean;
  createdAfter?: string;
  createdBefore?: string;
}

export interface LobbySearchRequest {
  query?: string;
  filters?: LobbySearchFilters;
  sortBy?: 'name' | 'created_at' | 'current_players' | 'capacity';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

// In-memory storage adapter interface
export interface StorageAdapter<T> {
  create(data: Omit<T, 'id' | 'created_at' | 'updated_at'>): Promise<T>;
  findById(id: string): Promise<T | null>;
  findMany(filters?: Partial<T>): Promise<T[]>;
  update(id: string, data: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
  count(filters?: Partial<T>): Promise<number>;
  findOne(filters: Partial<T>): Promise<T | null>;
  exists(id: string): Promise<boolean>;
  clear(): Promise<void>;
  getAll(): Promise<T[]>;
  findByUserId?(userId: string): Promise<T | null>;
}

// Error handling types
export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    field?: string;
    details?: any;
  };
  timestamp: string;
  path: string;
  method: string;
}

// Rate limiting types
export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

export interface RateLimitInfo {
  limit: number;
  current: number;
  remaining: number;
  resetTime: Date;
}

// Active user session type
export interface UserSession {
  userId: string;
  displayName: string;
  avatarId?: string;
  connectedAt: string;
  lastActivity: string;
  currentLobbyId?: string;
}

// Real-time event types
export type RealTimeEventType =
  | 'user_joined'
  | 'user_left'
  | 'lobby_updated'
  | 'message_sent'
  | 'game_started'
  | 'game_ended'
  | 'player_ready'
  | 'player_not_ready';

export interface RealTimeEvent {
  type: RealTimeEventType;
  lobbyId: string;
  userId?: string;
  data?: any;
  timestamp: string;
}
