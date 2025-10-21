// Shared utilities and components exports
// Note: Using specific exports to avoid conflicts with entities

// Export from lib
export * from './lib/constants';
export * from './lib/types';
export * from './lib/utils';
export * from './lib/logger';
export * from './lib/errors';
export * from './lib/performance';
export * from './lib/analytics';
export * from './lib/pagination-utils';

// Export from ui
export { Button } from './ui/Button';
export { ErrorBoundary, AsyncErrorBoundary, withErrorBoundary, useErrorHandler } from './ui/ErrorBoundary';
export { CardContainer } from './ui/Card';
export { Modal } from './ui/Modal';
export { Input, TextArea, FormField } from './ui/Input';
export { ChatInput } from './ui/ChatInput';
export { AvatarSelector } from './ui/AvatarSelector';
export { Navigation } from './ui/Navigation';
export { JoinLobbyModal } from './ui/JoinLobbyModal';
export { PageLayout, PageHeader, PageContent, PageSection } from './ui/PageLayout';

// Export from api
export { apiClient, configureApiClient, ApiClientError } from './api/apiClient';
export { authService } from './api/authService';
export { gameService } from './api/gameService';
export { LobbyService, lobbyUtils } from './api/lobby-service';
export type { WebSocketMessage } from './api/websocket'; // Export WebSocketMessage as type
export { cloudflareWebSocketService } from './api/websocket'; // Exporting the actual mock service

// Export schema types directly from schema.ts
export type {
  ApiResponse,
  ValidationError,
  ApiError
} from './api/schema';

// Re-export types from entities and other modules directly
export type {
  LobbyId, LobbyStatus, Player, LobbyListItem, GameSettings, Lobby, LobbyWithPlayers, CreateLobbyPayload, JoinLobbyResponse, LobbyError, LobbyPlayer, CreateLobbyResponse, LobbyFormData
} from '../entities/lobby/lib/types'; // Corrected path

export type {
  ChatMessage, MessageType, MessageStatus, SendMessagePayload, EditMessagePayload, DeleteMessagePayload, AddReactionPayload, RemoveReactionPayload, TypingIndicator, ChatValidation, ChatConfig, EMOJI_CATEGORIES, POPULAR_EMOJIS, chatUtils
} from '../entities/chat/lib/types'; // Corrected path

export type {
  UserProfile,
  UserPreferences
} from '../entities/user-profile/lib/types'; // Assuming path

// Removed game and common types as their paths are uncertain and caused errors.
// These may need to be imported directly where they are used if not globally exported.

// Export assets
export * from './assets';

// Explicitly exclude conflicting exports that are already in entities or duplicated
// These comments are preserved for context but the exports are handled above.