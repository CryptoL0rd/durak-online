/**
 * Filter state management store for lobby filtering with URL persistence
 * Uses Zustand for state management and provides URL synchronization
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import {
  LobbyFilterCriteria,
  FilterState,
  FilterPreset,
  SavedSearch,
  LobbySortField,
  SortOrder,
  UrlFilterState
} from './filter-types';

// Default filter criteria
const DEFAULT_CRITERIA: LobbyFilterCriteria = {
  sortBy: LobbySortField.CREATED_AT,
  sortOrder: SortOrder.DESC,
};

// URL parameter keys for persistence
const URL_KEYS = {
  SEARCH: 'q',
  STATUS: 'status',
  MIN_CAPACITY: 'minCapacity',
  MAX_CAPACITY: 'maxCapacity',
  MIN_PLAYERS: 'minPlayers',
  MAX_PLAYERS: 'maxPlayers',
  IS_PRIVATE: 'isPrivate',
  SORT_BY: 'sortBy',
  SORT_ORDER: 'sortOrder',
  PAGE: 'page',
  LIMIT: 'limit',
  PRESET_ID: 'presetId',
} as const;

interface FilterStore extends Omit<FilterState, 'hasActiveFilters'> {
  // Override hasActiveFilters as a function instead of boolean
  hasActiveFilters: boolean;

  // URL synchronization
  isUrlSynced: boolean;
  lastUrlState: string;

  // Actions
  setCriteria: (criteria: LobbyFilterCriteria) => void;
  updateCriteria: (updates: Partial<LobbyFilterCriteria>) => void;
  setPreset: (preset?: FilterPreset) => void;
  setExpanded: (expanded: boolean) => void;
  resetFilters: () => void;

  // URL persistence
  syncWithUrl: () => void;
  updateFromUrl: () => void;
  updateUrl: (criteria?: LobbyFilterCriteria, pagination?: { page?: number; limit?: number }) => void;

  // Search history
  addToSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;

  // Presets management
  addRecentPreset: (preset: FilterPreset) => void;
  saveSearch: (name: string, criteria: LobbyFilterCriteria) => Promise<void>;
  loadSavedSearches: () => Promise<void>;

  // Utility functions
  checkActiveFilters: () => boolean;
  getFilterSummary: () => string;
}

/**
 * Create the filter store with Zustand
 */
export const useFilterStore = create<FilterStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    criteria: DEFAULT_CRITERIA,
    activePreset: undefined,
    isFiltersOpen: false,
    hasActiveFilters: false,
    searchHistory: [],
    recentPresets: [],
    isUrlSynced: false,
    lastUrlState: '',

    // Actions
    setCriteria: (criteria: LobbyFilterCriteria) => {
      const hasActiveFilters = get().checkActiveFilters();
      set({
        criteria,
        hasActiveFilters,
        activePreset: undefined // Clear active preset when criteria changes manually
      });

      // Update URL when criteria changes
      get().updateUrl(criteria);
    },

    updateCriteria: (updates: Partial<LobbyFilterCriteria>) => {
      const currentCriteria = get().criteria;
      const newCriteria = { ...currentCriteria, ...updates };
      get().setCriteria(newCriteria);
    },

    setPreset: (preset?: FilterPreset) => {
      set({ activePreset: preset });

      if (preset) {
        get().setCriteria(preset.criteria);
        get().addRecentPreset(preset);
      }
    },

    setExpanded: (expanded: boolean) => {
      set({ isFiltersOpen: expanded });
    },

    resetFilters: () => {
      const defaultState: Partial<FilterStore> = {
        criteria: DEFAULT_CRITERIA,
        activePreset: undefined,
        hasActiveFilters: false,
        searchHistory: get().searchHistory.slice(0, 10), // Keep last 10 searches
      };

      set(defaultState);
      get().updateUrl(DEFAULT_CRITERIA);
    },

    // URL synchronization methods
    syncWithUrl: () => {
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        const urlState = urlParams.toString();

        if (urlState !== get().lastUrlState) {
          get().updateFromUrl();
        }
      }
    },

    updateFromUrl: () => {
      if (typeof window === 'undefined') return;

      try {
        const urlParams = new URLSearchParams(window.location.search);
        const parsed = parseUrlToFilters(urlParams);

        if (parsed.criteria || parsed.pagination) {
          const currentCriteria = get().criteria;

          // Merge with current criteria to preserve non-URL state
          const newCriteria = {
            ...currentCriteria,
            ...parsed.criteria,
          };

          set({
            criteria: newCriteria,
            hasActiveFilters: get().checkActiveFilters(),
            lastUrlState: urlParams.toString(),
            isUrlSynced: true,
          });
        }
      } catch (error) {
        console.warn('Failed to parse URL filters:', error);
      }
    },

    updateUrl: (criteria?: LobbyFilterCriteria, pagination?: { page?: number; limit?: number }) => {
      if (typeof window === 'undefined') return;

      try {
        const currentUrl = new URL(window.location.href);
        const targetCriteria = criteria || get().criteria;

        // Clear existing filter params
        Object.values(URL_KEYS).forEach(key => {
          currentUrl.searchParams.delete(key);
        });

        // Add new filter params
        if (targetCriteria.searchQuery) {
          currentUrl.searchParams.set(URL_KEYS.SEARCH, targetCriteria.searchQuery);
        }

        if (targetCriteria.status?.length) {
          currentUrl.searchParams.set(URL_KEYS.STATUS, targetCriteria.status.join(','));
        }

        if (targetCriteria.minCapacity !== undefined) {
          currentUrl.searchParams.set(URL_KEYS.MIN_CAPACITY, targetCriteria.minCapacity.toString());
        }

        if (targetCriteria.maxCapacity !== undefined) {
          currentUrl.searchParams.set(URL_KEYS.MAX_CAPACITY, targetCriteria.maxCapacity.toString());
        }

        if (targetCriteria.minPlayers !== undefined) {
          currentUrl.searchParams.set(URL_KEYS.MIN_PLAYERS, targetCriteria.minPlayers.toString());
        }

        if (targetCriteria.maxPlayers !== undefined) {
          currentUrl.searchParams.set(URL_KEYS.MAX_PLAYERS, targetCriteria.maxPlayers.toString());
        }

        if (targetCriteria.isPrivate !== undefined) {
          currentUrl.searchParams.set(URL_KEYS.IS_PRIVATE, targetCriteria.isPrivate.toString());
        }

        if (targetCriteria.sortBy) {
          currentUrl.searchParams.set(URL_KEYS.SORT_BY, targetCriteria.sortBy);
        }

        if (targetCriteria.sortOrder) {
          currentUrl.searchParams.set(URL_KEYS.SORT_ORDER, targetCriteria.sortOrder);
        }

        if (pagination?.page !== undefined) {
          currentUrl.searchParams.set(URL_KEYS.PAGE, pagination.page.toString());
        }

        if (pagination?.limit !== undefined) {
          currentUrl.searchParams.set(URL_KEYS.LIMIT, pagination.limit.toString());
        }

        const presetId = get().activePreset?.id;
        if (presetId) {
          currentUrl.searchParams.set(URL_KEYS.PRESET_ID, presetId);
        }

        const newUrlState = currentUrl.searchParams.toString();

        // Only update if URL actually changed
        if (newUrlState !== get().lastUrlState) {
          window.history.replaceState({}, '', currentUrl.toString());
          set({ lastUrlState: newUrlState });
        }
      } catch (error) {
        console.warn('Failed to update URL:', error);
      }
    },

    // Search history management
    addToSearchHistory: (query: string) => {
      if (!query.trim()) return;

      const trimmedQuery = query.trim();
      const currentHistory = get().searchHistory;

      // Remove if already exists and add to front
      const filteredHistory = currentHistory.filter(q => q !== trimmedQuery);
      const newHistory = [trimmedQuery, ...filteredHistory].slice(0, 20); // Keep last 20 searches

      set({ searchHistory: newHistory });

      // Persist to localStorage
      try {
        localStorage.setItem('lobby-search-history', JSON.stringify(newHistory));
      } catch (error) {
        console.warn('Failed to save search history:', error);
      }
    },

    clearSearchHistory: () => {
      set({ searchHistory: [] });

      try {
        localStorage.removeItem('lobby-search-history');
      } catch (error) {
        console.warn('Failed to clear search history:', error);
      }
    },

    // Recent presets management
    addRecentPreset: (preset: FilterPreset) => {
      const currentPresets = get().recentPresets;
      const filteredPresets = currentPresets.filter(p => p.id !== preset.id);
      const newPresets = [preset, ...filteredPresets].slice(0, 5); // Keep last 5 presets

      set({ recentPresets: newPresets });

      // Persist to localStorage
      try {
        localStorage.setItem('lobby-recent-presets', JSON.stringify(newPresets));
      } catch (error) {
        console.warn('Failed to save recent presets:', error);
      }
    },

    // Placeholder implementations for async operations
    saveSearch: async (name: string, criteria: LobbyFilterCriteria) => {
      // TODO: Implement API call to save search
      console.log('Saving search:', { name, criteria });
    },

    loadSavedSearches: async () => {
      // TODO: Implement API call to load saved searches
      console.log('Loading saved searches');
    },

    // Utility functions
    checkActiveFilters: () => {
      return hasActiveFiltersCheck(get().criteria);
    },

    getFilterSummary: () => {
      return getFilterSummaryText(get().criteria);
    },
  }))
);

/**
 * Helper function to check if criteria has active filters
 */
function hasActiveFiltersCheck(criteria: LobbyFilterCriteria): boolean {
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
}

/**
 * Helper function to generate filter summary text
 */
function getFilterSummaryText(criteria: LobbyFilterCriteria): string {
  const parts: string[] = [];

  if (criteria.searchQuery) {
    parts.push(`"${criteria.searchQuery}"`);
  }

  if (criteria.status?.length) {
    parts.push(`${criteria.status.length} status`);
  }

  if (criteria.minCapacity || criteria.maxCapacity) {
    parts.push('capacity filter');
  }

  if (criteria.minPlayers || criteria.maxPlayers) {
    parts.push('player filter');
  }

  if (criteria.isPrivate !== undefined) {
    parts.push(criteria.isPrivate ? 'private only' : 'public only');
  }

  if (criteria.gameSettings) {
    parts.push('game settings');
  }

  return parts.length > 0 ? `${parts.join(', ')} active` : 'No filters';
}

/**
 * Parse URL parameters into filter criteria
 */
function parseUrlToFilters(urlParams: URLSearchParams): {
  criteria: Partial<LobbyFilterCriteria>;
  pagination?: { page?: number; limit?: number };
} {
  const criteria: Partial<LobbyFilterCriteria> = {};

  // Parse search query
  const search = urlParams.get(URL_KEYS.SEARCH);
  if (search) {
    criteria.searchQuery = search;
  }

  // Parse status filter
  const status = urlParams.get(URL_KEYS.STATUS);
  if (status) {
    criteria.status = status.split(',') as any[];
  }

  // Parse capacity filters
  const minCapacity = urlParams.get(URL_KEYS.MIN_CAPACITY);
  if (minCapacity) {
    criteria.minCapacity = parseInt(minCapacity, 10);
  }

  const maxCapacity = urlParams.get(URL_KEYS.MAX_CAPACITY);
  if (maxCapacity) {
    criteria.maxCapacity = parseInt(maxCapacity, 10);
  }

  // Parse player filters
  const minPlayers = urlParams.get(URL_KEYS.MIN_PLAYERS);
  if (minPlayers) {
    criteria.minPlayers = parseInt(minPlayers, 10);
  }

  const maxPlayers = urlParams.get(URL_KEYS.MAX_PLAYERS);
  if (maxPlayers) {
    criteria.maxPlayers = parseInt(maxPlayers, 10);
  }

  // Parse privacy filter
  const isPrivate = urlParams.get(URL_KEYS.IS_PRIVATE);
  if (isPrivate !== null) {
    criteria.isPrivate = isPrivate === 'true';
  }

  // Parse sorting
  const sortBy = urlParams.get(URL_KEYS.SORT_BY) as LobbySortField;
  if (sortBy) {
    criteria.sortBy = sortBy;
  }

  const sortOrder = urlParams.get(URL_KEYS.SORT_ORDER) as SortOrder;
  if (sortOrder) {
    criteria.sortOrder = sortOrder;
  }

  // Parse pagination
  const page = urlParams.get(URL_KEYS.PAGE);
  const limit = urlParams.get(URL_KEYS.LIMIT);

  const pagination = page || limit ? {
    ...(page && { page: parseInt(page, 10) }),
    ...(limit && { limit: parseInt(limit, 10) }),
  } : undefined;

  return { criteria, pagination };
}

/**
 * Initialize store with URL state and localStorage data
 */
export function initializeFilterStore(): void {
  // Load search history from localStorage
  try {
    const savedHistory = localStorage.getItem('lobby-search-history');
    if (savedHistory) {
      const searchHistory = JSON.parse(savedHistory);
      useFilterStore.setState({ searchHistory });
    }
  } catch (error) {
    console.warn('Failed to load search history:', error);
  }

  // Load recent presets from localStorage
  try {
    const savedPresets = localStorage.getItem('lobby-recent-presets');
    if (savedPresets) {
      const recentPresets = JSON.parse(savedPresets);
      useFilterStore.setState({ recentPresets });
    }
  } catch (error) {
    console.warn('Failed to load recent presets:', error);
  }

  // Sync with current URL
  useFilterStore.getState().updateFromUrl();

  // Set up URL synchronization listener
  if (typeof window !== 'undefined') {
    // Listen for browser back/forward navigation
    window.addEventListener('popstate', () => {
      useFilterStore.getState().updateFromUrl();
    });

    // Periodic URL sync to handle external URL changes
    setInterval(() => {
      useFilterStore.getState().syncWithUrl();
    }, 500);
  }
}

/**
 * Filter store utilities
 */
export const filterStoreUtils = {
  /**
   * Export current filter state for sharing
   */
  exportFilterState: (state: FilterStore): UrlFilterState => {
    return {
      criteria: state.criteria,
      page: 1, // Default page
      limit: 20, // Default limit
      presetId: state.activePreset?.id,
    };
  },

  /**
   * Import filter state from external source
   */
  importFilterState: (urlState: UrlFilterState): LobbyFilterCriteria => {
    return urlState.criteria;
  },

  /**
   * Generate shareable URL for current filters
   */
  generateShareableUrl: (baseUrl?: string): string => {
    const state = useFilterStore.getState();
    const criteria = state.criteria;

    if (typeof window === 'undefined') {
      return baseUrl || '';
    }

    const url = new URL(window.location.origin + (baseUrl || window.location.pathname));

    if (criteria.searchQuery) {
      url.searchParams.set(URL_KEYS.SEARCH, criteria.searchQuery);
    }

    if (criteria.status?.length) {
      url.searchParams.set(URL_KEYS.STATUS, criteria.status.join(','));
    }

    if (criteria.minCapacity !== undefined) {
      url.searchParams.set(URL_KEYS.MIN_CAPACITY, criteria.minCapacity.toString());
    }

    if (criteria.maxCapacity !== undefined) {
      url.searchParams.set(URL_KEYS.MAX_CAPACITY, criteria.maxCapacity.toString());
    }

    if (criteria.minPlayers !== undefined) {
      url.searchParams.set(URL_KEYS.MIN_PLAYERS, criteria.minPlayers.toString());
    }

    if (criteria.maxPlayers !== undefined) {
      url.searchParams.set(URL_KEYS.MAX_PLAYERS, criteria.maxPlayers.toString());
    }

    if (criteria.isPrivate !== undefined) {
      url.searchParams.set(URL_KEYS.IS_PRIVATE, criteria.isPrivate.toString());
    }

    if (criteria.sortBy) {
      url.searchParams.set(URL_KEYS.SORT_BY, criteria.sortBy);
    }

    if (criteria.sortOrder) {
      url.searchParams.set(URL_KEYS.SORT_ORDER, criteria.sortOrder);
    }

    return url.toString();
  },
};