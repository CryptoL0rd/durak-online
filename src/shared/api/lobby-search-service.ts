/**
 * Advanced lobby search service for the Durak online game
 * Handles filtering, searching, and pagination of lobbies
 */

import { apiClient } from './apiClient';
import { ApiResponse } from './schema';
import {
  LobbyFilterCriteria,
  AdvancedSearchRequest,
  AdvancedSearchResponse,
  FilterPreset,
  SavedSearch,
  FilterSuggestion,
  LobbySortField,
  SortOrder,
  FilterAnalytics,
  PaginationOptions,
  FilterResultMetadata
} from '../../entities/lobby/lib/filter-types';
import { LobbyListItem } from '../../entities/lobby/lib/types';

/**
 * Advanced lobby search service class
 */
export class LobbySearchService {
  private static readonly BASE_URL = '/lobbies/search';
  private static readonly PRESETS_URL = '/lobbies/presets';
  private static readonly ANALYTICS_URL = '/lobbies/analytics';

  /**
   * Search lobbies with advanced filtering criteria
   * @param criteria - Filter criteria for the search
   * @param pagination - Pagination options
   * @param includeMetadata - Whether to include search metadata
   * @returns Promise<ApiResponse<AdvancedSearchResponse>>
   */
  static async searchLobbies(
    criteria: LobbyFilterCriteria,
    pagination: PaginationOptions = { page: 1, limit: 20 },
    includeMetadata = true
  ): Promise<ApiResponse<AdvancedSearchResponse>> {
    try {
      // Validate criteria
      const validationResult = this.validateCriteria(criteria);
      if (!validationResult.isValid) {
        return {
          success: false,
          error: `Invalid search criteria: ${validationResult.errors.join(', ')}`,
          data: undefined,
        };
      }

      // Build request payload
      const request: AdvancedSearchRequest = {
        criteria,
        pagination,
        includeMetadata,
      };

      // Make API request
      const response = await apiClient.post<AdvancedSearchResponse>(
        this.BASE_URL,
        request
      );

      // Track search analytics if successful
      if (response.success && response.data) {
        this.trackSearchAnalytics(criteria).catch(error => {
          console.warn('Failed to track search analytics:', error);
        });
      }

      return response;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Search failed',
        data: undefined,
      };
    }
  }

  /**
   * Get filter suggestions based on current criteria
   * @param criteria - Current filter criteria
   * @returns Promise<ApiResponse<FilterSuggestion[]>>
   */
  static async getFilterSuggestions(
    criteria: LobbyFilterCriteria
  ): Promise<ApiResponse<FilterSuggestion[]>> {
    try {
      const response = await apiClient.post<FilterSuggestion[]>(
        `${this.BASE_URL}/suggestions`,
        { criteria }
      );

      return response;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get suggestions',
        data: undefined,
      };
    }
  }

  /**
   * Save a filter preset
   * @param preset - Filter preset to save
   * @param authToken - User authentication token
   * @returns Promise<ApiResponse<FilterPreset>>
   */
  static async saveFilterPreset(
    preset: Omit<FilterPreset, 'id' | 'createdAt' | 'usageCount'>,
    authToken: string
  ): Promise<ApiResponse<FilterPreset>> {
    try {
      const response = await apiClient.post<FilterPreset>(
        this.PRESETS_URL,
        preset,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      return response;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save preset',
        data: undefined,
      };
    }
  }

  /**
   * Get user's saved search presets
   * @param authToken - User authentication token
   * @returns Promise<ApiResponse<SavedSearch[]>>
   */
  static async getSavedSearches(
    authToken: string
  ): Promise<ApiResponse<SavedSearch[]>> {
    try {
      const response = await apiClient.get<SavedSearch[]>(
        `${this.PRESETS_URL}/saved`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      return response;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get saved searches',
        data: undefined,
      };
    }
  }

  /**
   * Update a saved search
   * @param searchId - ID of the saved search to update
   * @param updates - Updates to apply
   * @param authToken - User authentication token
   * @returns Promise<ApiResponse<SavedSearch>>
   */
  static async updateSavedSearch(
    searchId: string,
    updates: Partial<SavedSearch>,
    authToken: string
  ): Promise<ApiResponse<SavedSearch>> {
    try {
      const response = await apiClient.patch<SavedSearch>(
        `${this.PRESETS_URL}/saved/${searchId}`,
        updates,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      return response;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update saved search',
        data: undefined,
      };
    }
  }

  /**
   * Delete a saved search
   * @param searchId - ID of the saved search to delete
   * @param authToken - User authentication token
   * @returns Promise<ApiResponse<void>>
   */
  static async deleteSavedSearch(
    searchId: string,
    authToken: string
  ): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete<void>(
        `${this.PRESETS_URL}/saved/${searchId}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      return response;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete saved search',
        data: undefined,
      };
    }
  }

  /**
   * Get public filter presets
   * @returns Promise<ApiResponse<FilterPreset[]>>
   */
  static async getPublicPresets(): Promise<ApiResponse<FilterPreset[]>> {
    try {
      const response = await apiClient.get<FilterPreset[]>(
        `${this.PRESETS_URL}/public`
      );

      return response;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get public presets',
        data: undefined,
      };
    }
  }

  /**
   * Get filter analytics and usage statistics
   * @param authToken - User authentication token (admin required)
   * @returns Promise<ApiResponse<FilterAnalytics>>
   */
  static async getFilterAnalytics(
    authToken: string
  ): Promise<ApiResponse<FilterAnalytics>> {
    try {
      const response = await apiClient.get<FilterAnalytics>(
        this.ANALYTICS_URL,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      return response;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get analytics',
        data: undefined,
      };
    }
  }

  /**
   * Validate search criteria
   * @param criteria - Criteria to validate
   * @returns Validation result
   */
  private static validateCriteria(criteria: LobbyFilterCriteria): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    // Validate capacity range
    if (criteria.minCapacity !== undefined && criteria.maxCapacity !== undefined) {
      if (criteria.minCapacity > criteria.maxCapacity) {
        errors.push('Minimum capacity cannot be greater than maximum capacity');
      }
    }

    // Validate player range
    if (criteria.minPlayers !== undefined && criteria.maxPlayers !== undefined) {
      if (criteria.minPlayers > criteria.maxPlayers) {
        errors.push('Minimum players cannot be greater than maximum players');
      }
    }

    // Validate date range
    if (criteria.createdAfter && criteria.createdBefore) {
      if (criteria.createdAfter > criteria.createdBefore) {
        errors.push('Created after date cannot be after created before date');
      }
    }

    // Validate search query length
    if (criteria.searchQuery && criteria.searchQuery.length > 100) {
      errors.push('Search query cannot exceed 100 characters');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Track search analytics (client-side tracking)
   * @param criteria - Search criteria used
   */
  private static async trackSearchAnalytics(criteria: LobbyFilterCriteria): Promise<void> {
    try {
      // Calculate filter complexity for analytics
      const complexity = this.calculateFilterComplexity(criteria);

      // Send analytics data (in a real app, this might go to a separate analytics service)
      await apiClient.post('/analytics/search', {
        timestamp: new Date().toISOString(),
        filterComplexity: complexity,
        hasTextSearch: !!criteria.searchQuery,
        hasStatusFilter: !!criteria.status?.length,
        hasCapacityFilter: !!(criteria.minCapacity || criteria.maxCapacity),
        hasDateFilter: !!(criteria.createdAfter || criteria.createdBefore),
      });
    } catch (error) {
      // Silently fail analytics tracking to avoid disrupting user experience
      console.warn('Analytics tracking failed:', error);
    }
  }

  /**
   * Calculate the complexity of filter criteria
   * @param criteria - Filter criteria to analyze
   * @returns Complexity score (0-10)
   */
  private static calculateFilterComplexity(criteria: LobbyFilterCriteria): number {
    let complexity = 0;

    if (criteria.searchQuery) complexity += 1;
    if (criteria.status?.length) complexity += criteria.status.length * 0.5;
    if (criteria.minCapacity || criteria.maxCapacity) complexity += 1;
    if (criteria.minPlayers || criteria.maxPlayers) complexity += 1;
    if (criteria.isPrivate !== undefined) complexity += 0.5;
    if (criteria.gameSettings) complexity += 2;
    if (criteria.createdAfter || criteria.createdBefore) complexity += 1;
    if (criteria.createdBy) complexity += 0.5;

    return Math.min(complexity, 10);
  }

  /**
   * Build query string from criteria for URL persistence
   * @param criteria - Filter criteria
   * @param pagination - Pagination options
   * @returns URL search parameters string
   */
  static buildQueryString(
    criteria: LobbyFilterCriteria,
    pagination?: PaginationOptions
  ): string {
    const params = new URLSearchParams();

    if (criteria.searchQuery) {
      params.set('q', criteria.searchQuery);
    }

    if (criteria.status?.length) {
      params.set('status', criteria.status.join(','));
    }

    if (criteria.minCapacity !== undefined) {
      params.set('minCapacity', criteria.minCapacity.toString());
    }

    if (criteria.maxCapacity !== undefined) {
      params.set('maxCapacity', criteria.maxCapacity.toString());
    }

    if (criteria.minPlayers !== undefined) {
      params.set('minPlayers', criteria.minPlayers.toString());
    }

    if (criteria.maxPlayers !== undefined) {
      params.set('maxPlayers', criteria.maxPlayers.toString());
    }

    if (criteria.isPrivate !== undefined) {
      params.set('isPrivate', criteria.isPrivate.toString());
    }

    if (criteria.sortBy) {
      params.set('sortBy', criteria.sortBy);
    }

    if (criteria.sortOrder) {
      params.set('sortOrder', criteria.sortOrder);
    }

    if (pagination) {
      params.set('page', pagination.page.toString());
      params.set('limit', pagination.limit.toString());
    }

    return params.toString();
  }

  /**
   * Parse URL search parameters into filter criteria
   * @param searchParams - URL search parameters string
   * @returns Parsed filter criteria and pagination
   */
  static parseQueryString(searchParams: string): {
    criteria: LobbyFilterCriteria;
    pagination?: PaginationOptions;
  } {
    const params = new URLSearchParams(searchParams);
    const criteria: LobbyFilterCriteria = {};

    // Parse search query
    const query = params.get('q');
    if (query) {
      criteria.searchQuery = query;
    }

    // Parse status filter
    const status = params.get('status');
    if (status) {
      criteria.status = status.split(',') as any[];
    }

    // Parse capacity filters
    const minCapacity = params.get('minCapacity');
    if (minCapacity) {
      criteria.minCapacity = parseInt(minCapacity, 10);
    }

    const maxCapacity = params.get('maxCapacity');
    if (maxCapacity) {
      criteria.maxCapacity = parseInt(maxCapacity, 10);
    }

    // Parse player filters
    const minPlayers = params.get('minPlayers');
    if (minPlayers) {
      criteria.minPlayers = parseInt(minPlayers, 10);
    }

    const maxPlayers = params.get('maxPlayers');
    if (maxPlayers) {
      criteria.maxPlayers = parseInt(maxPlayers, 10);
    }

    // Parse privacy filter
    const isPrivate = params.get('isPrivate');
    if (isPrivate !== null) {
      criteria.isPrivate = isPrivate === 'true';
    }

    // Parse sorting
    const sortBy = params.get('sortBy') as LobbySortField;
    if (sortBy) {
      criteria.sortBy = sortBy;
    }

    const sortOrder = params.get('sortOrder') as SortOrder;
    if (sortOrder) {
      criteria.sortOrder = sortOrder;
    }

    // Parse pagination
    const page = params.get('page');
    const limit = params.get('limit');

    const pagination: PaginationOptions | undefined = page && limit ? {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    } : undefined;

    return { criteria, pagination };
  }
}

/**
 * Utility functions for lobby search
 */
export const lobbySearchUtils = {
  /**
   * Get default search criteria
   * @returns Default filter criteria
   */
  getDefaultCriteria: (): LobbyFilterCriteria => ({
    sortBy: LobbySortField.CREATED_AT,
    sortOrder: SortOrder.DESC,
  }),

  /**
   * Get popular filter presets for quick access
   * @returns Array of popular preset names
   */
  getPopularPresetNames: (): string[] => [
    'Recently Created',
    'Nearly Full Lobbies',
    'Private Games Only',
    'Large Groups (5-6 players)',
    'Quick Games (2-3 players)',
  ],

  /**
   * Format filter summary for display
   * @param criteria - Filter criteria to summarize
   * @returns Human-readable summary string
   */
  formatFilterSummary: (criteria: LobbyFilterCriteria): string => {
    const parts: string[] = [];

    if (criteria.searchQuery) {
      parts.push(`search: "${criteria.searchQuery}"`);
    }

    if (criteria.status?.length) {
      parts.push(`status: ${criteria.status.join(', ')}`);
    }

    if (criteria.minCapacity || criteria.maxCapacity) {
      const capacity = [];
      if (criteria.minCapacity) capacity.push(`min: ${criteria.minCapacity}`);
      if (criteria.maxCapacity) capacity.push(`max: ${criteria.maxCapacity}`);
      parts.push(`capacity: ${capacity.join(', ')}`);
    }

    if (criteria.isPrivate !== undefined) {
      parts.push(`privacy: ${criteria.isPrivate ? 'private' : 'public'}`);
    }

    return parts.length > 0 ? parts.join(', ') : 'No filters applied';
  },

  /**
   * Check if criteria has active filters
   * @param criteria - Filter criteria to check
   * @returns True if any filters are active
   */
  hasActiveFilters: (criteria: LobbyFilterCriteria): boolean => {
    return !!(
      criteria.searchQuery ||
      criteria.status?.length ||
      criteria.minCapacity !== undefined ||
      criteria.maxCapacity !== undefined ||
      criteria.minPlayers !== undefined ||
      criteria.maxPlayers !== undefined ||
      criteria.isPrivate !== undefined ||
      criteria.gameSettings ||
      criteria.createdAfter ||
      criteria.createdBefore ||
      criteria.createdBy
    );
  },
};