// Placeholder for API response schema
export type ApiResponse<T> = {
  success: boolean;
  data: T | undefined;
  error: string | undefined | null;
};

// Define types that are unique to this schema file
export type ValidationError = {
  field: string;
  message: string;
};

export type ApiError = {
  statusCode: number;
  message: string;
  errors?: ValidationError[];
};

// Re-export types from other modules using correct relative paths and export type
// Ensure these are correctly defined and exported in their respective files.
export type {
  LobbyId, LobbyStatus, Player, LobbyListItem, GameSettings, Lobby, LobbyWithPlayers, CreateLobbyPayload, JoinLobbyResponse, LobbyError, LobbyPlayer, CreateLobbyResponse, LobbyFormData
} from '../../entities/lobby/lib/types';

export type {
  ChatMessage, MessageType, MessageStatus, SendMessagePayload, EditMessagePayload, DeleteMessagePayload, AddReactionPayload, RemoveReactionPayload, TypingIndicator, ChatValidation, ChatConfig, EMOJI_CATEGORIES, POPULAR_EMOJIS, chatUtils
} from '../../entities/chat/lib/types';

export type {
  PaginationMetadata, PaginationConfig, SortConfig, UsePaginationReturn, UseSortingReturn, PAGINATION_PRESETS, PAGE_SIZE_OPTIONS
} from '../../shared/lib/pagination-utils';

// were previously defined locally in schema.ts but caused conflicts.
// If they are intended to be exported from schema.ts, they need to be defined here
// and properly exported, ensuring no other file defines them.
// For now, assuming they are defined and exported correctly in other relevant modules.
