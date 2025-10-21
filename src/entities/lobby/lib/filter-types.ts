/**
 * Advanced filtering types and interfaces for lobby discovery
 */

// Filter criteria interface for lobby search
export interface LobbyFilterCriteria {
  // Text search
  searchQuery?: string;

  // Status filters
  status?: LobbyStatus[];

  // Capacity filters
  minCapacity?: number;
  maxCapacity?: number;
  capacityRange?: [number, number];

  // Player count filters
  minPlayers?: number;
  maxPlayers?: number;
  playerRange?: [number, number];

  // Privacy filter
  isPrivate?: boolean;

  // Game settings filters
  gameSettings?: GameSettingsFilter;

  // Date filters
  createdAfter?: Date;
  createdBefore?: Date;
  createdWithinHours?: number;

  // Creator filter
  createdBy?: string;

  // Sorting options
  sortBy?: LobbySortField;
  sortOrder?: SortOrder;
}

// Game settings specific filters
export interface GameSettingsFilter {
  deckSize?: number[];
  attackLimit?: number[];
  allowSurrender?: boolean;
}

// Sorting options
export enum LobbySortField {
  NAME = 'name',
  CAPACITY = 'capacity',
  CURRENT_PLAYERS = 'current_players',
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
  STATUS = 'status'
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc'
}

// Filter preset interface
export interface FilterPreset {
  id: string;
  name: string;
  description?: string;
  criteria: LobbyFilterCriteria;
  isDefault?: boolean;
  createdBy?: string;
  createdAt: Date;
  usageCount: number;
  isPublic: boolean;
}

// Saved search interface (extends preset with user-specific data)
export interface SavedSearch extends FilterPreset {
  userId: string;
  lastUsed?: Date;
  isFavorite: boolean;
}

// Filter state interface for UI management
export interface FilterState {
  criteria: LobbyFilterCriteria;
  activePreset?: FilterPreset;
  isFiltersOpen: boolean;
  hasActiveFilters: boolean;
  searchHistory: string[];
  recentPresets: FilterPreset[];
}

// Filter result metadata
export interface FilterResultMetadata {
  totalCount: number;
  filteredCount: number;
  pageCount: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  executionTime: number;
  appliedFilters: string[];
  suggestions?: FilterSuggestion[];
}

// Filter suggestions for UI
export interface FilterSuggestion {
  type: 'status' | 'capacity' | 'players' | 'settings';
  label: string;
  value: any;
  count: number;
}

// Advanced search request payload
export interface AdvancedSearchRequest {
  criteria: LobbyFilterCriteria;
  pagination?: PaginationOptions;
  includeMetadata?: boolean;
}

// Pagination options
export interface PaginationOptions {
  page: number;
  limit: number;
  offset?: number;
}

// Advanced search response
export interface AdvancedSearchResponse {
  lobbies: LobbyListItem[];
  metadata: FilterResultMetadata;
  suggestions?: FilterSuggestion[];
}

// Filter analytics data
export interface FilterAnalytics {
  totalSearches: number;
  popularFilters: Array<{
    filterType: string;
    usageCount: number;
    averageResults: number;
  }>;
  noResultsQueries: Array<{
    query: string;
    count: number;
  }>;
  averageFilterComplexity: number;
  topPresets: FilterPreset[];
}

// URL persistence interface
export interface UrlFilterState {
  criteria: Partial<LobbyFilterCriteria>;
  page?: number;
  limit?: number;
  presetId?: string;
}

// Filter validation errors
export interface FilterValidationError {
  field: keyof LobbyFilterCriteria;
  message: string;
  code: string;
}

// Real-time filter update payload
export interface FilterUpdatePayload {
  type: 'lobby_created' | 'lobby_updated' | 'lobby_deleted' | 'lobby_joined' | 'lobby_left';
  lobbyId: string;
  lobby?: Partial<Lobby>;
  timestamp: Date;
}

// Import the existing types we need
import { LobbyStatus, GameSettings, Lobby, LobbyListItem } from './types';