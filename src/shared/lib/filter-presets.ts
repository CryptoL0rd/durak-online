/**
 * Filter presets and saved searches management
 * Provides functionality for creating, managing, and using filter presets
 */

import {
  FilterPreset,
  SavedSearch,
  LobbyFilterCriteria,
  LobbySortField,
  SortOrder
} from '../../entities/lobby/lib/filter-types';
import { LobbyStatus } from '../../entities/lobby/lib/types';

// Default filter presets that come with the application
export const DEFAULT_PRESETS: Omit<FilterPreset, 'id' | 'createdAt' | 'usageCount'>[] = [
  {
    name: 'Recently Created',
    description: 'Show lobbies created in the last hour',
    criteria: {
      sortBy: LobbySortField.CREATED_AT,
      sortOrder: SortOrder.DESC,
      createdWithinHours: 1,
    },
    isDefault: true,
    isPublic: true,
  },
  {
    name: 'Nearly Full Lobbies',
    description: 'Lobbies that are almost at capacity',
    criteria: {
      sortBy: LobbySortField.CURRENT_PLAYERS,
      sortOrder: SortOrder.DESC,
      minPlayers: 3,
    },
    isDefault: true,
    isPublic: true,
  },
  {
    name: 'Private Games Only',
    description: 'Only show private lobbies',
    criteria: {
      isPrivate: true,
      sortBy: LobbySortField.CREATED_AT,
      sortOrder: SortOrder.DESC,
    },
    isDefault: true,
    isPublic: true,
  },
  {
    name: 'Large Groups (5-6 players)',
    description: 'Lobbies for larger groups',
    criteria: {
      minCapacity: 5,
      maxCapacity: 6,
      sortBy: LobbySortField.CAPACITY,
      sortOrder: SortOrder.DESC,
    },
    isDefault: true,
    isPublic: true,
  },
  {
    name: 'Quick Games (2-3 players)',
    description: 'Small lobbies for faster games',
    criteria: {
      minCapacity: 2,
      maxCapacity: 3,
      sortBy: LobbySortField.CREATED_AT,
      sortOrder: SortOrder.DESC,
    },
    isDefault: true,
    isPublic: true,
  },
  {
    name: 'Waiting for Players',
    description: 'Lobbies that need more players to start',
    criteria: {
      status: [LobbyStatus.WAITING],
      sortBy: LobbySortField.CREATED_AT,
      sortOrder: SortOrder.ASC,
    },
    isDefault: true,
    isPublic: true,
  },
];

// Preset management class
export class FilterPresetManager {
  private static instance: FilterPresetManager;
  private presets: Map<string, FilterPreset> = new Map();
  private savedSearches: Map<string, SavedSearch> = new Map();
  private recentPresets: FilterPreset[] = [];

  private constructor() {
    this.initializeDefaultPresets();
    this.loadFromStorage();
  }

  static getInstance(): FilterPresetManager {
    if (!FilterPresetManager.instance) {
      FilterPresetManager.instance = new FilterPresetManager();
    }
    return FilterPresetManager.instance;
  }

  /**
   * Get all available presets (default + user)
   */
  getAllPresets(): FilterPreset[] {
    return Array.from(this.presets.values());
  }

  /**
   * Get user saved searches only
   */
  getSavedSearches(userId: string): SavedSearch[] {
    return Array.from(this.savedSearches.values()).filter(search => search.userId === userId);
  }

  /**
   * Get public presets only
   */
  getPublicPresets(): FilterPreset[] {
    return Array.from(this.presets.values()).filter(preset => preset.isPublic);
  }

  /**
   * Get recent presets
   */
  getRecentPresets(): FilterPreset[] {
    return [...this.recentPresets];
  }

  /**
   * Get preset by ID
   */
  getPreset(id: string): FilterPreset | undefined {
    return this.presets.get(id);
  }

  /**
   * Save a new preset
   */
  savePreset(
    name: string,
    criteria: LobbyFilterCriteria,
    options: {
      description?: string;
      isPublic?: boolean;
      userId?: string;
    } = {}
  ): FilterPreset {
    const { description, isPublic = false, userId } = options;

    const preset: FilterPreset = {
      id: this.generateId(),
      name,
      description,
      criteria,
      isPublic,
      createdAt: new Date(),
      usageCount: 0,
    };

    this.presets.set(preset.id, preset);

    // If it's a user search, save as saved search too
    if (userId) {
      const savedSearch: SavedSearch = {
        ...preset,
        userId,
        isFavorite: false,
      };
      this.savedSearches.set(preset.id, savedSearch);
    }

    this.saveToStorage();
    return preset;
  }

  /**
   * Update an existing preset
   */
  updatePreset(
    id: string,
    updates: Partial<Omit<FilterPreset, 'id' | 'createdAt' | 'usageCount'>>
  ): FilterPreset | null {
    const preset = this.presets.get(id);
    if (!preset) {
      return null;
    }

    const updatedPreset = { ...preset, ...updates };
    this.presets.set(id, updatedPreset);

    // Update saved search if it exists
    const savedSearch = this.savedSearches.get(id);
    if (savedSearch) {
      Object.assign(savedSearch, updates);
    }

    this.saveToStorage();
    return updatedPreset;
  }

  /**
   * Delete a preset
   */
  deletePreset(id: string, userId?: string): boolean {
    const preset = this.presets.get(id);

    // Don't allow deletion of default presets unless forced
    if (preset?.isDefault && !userId) {
      return false;
    }

    this.presets.delete(id);
    this.savedSearches.delete(id);

    // Remove from recent presets
    this.recentPresets = this.recentPresets.filter(p => p.id !== id);

    this.saveToStorage();
    return true;
  }

  /**
   * Mark preset as used (increment usage count)
   */
  markPresetUsed(id: string): void {
    const preset = this.presets.get(id);
    if (preset) {
      preset.usageCount++;
      this.addToRecent(preset);
      this.saveToStorage();
    }
  }

  /**
   * Toggle favorite status for saved search
   */
  toggleFavorite(id: string, userId: string): boolean {
    const savedSearch = this.savedSearches.get(id);
    if (savedSearch && savedSearch.userId === userId) {
      savedSearch.isFavorite = !savedSearch.isFavorite;
      this.saveToStorage();
      return true;
    }
    return false;
  }

  /**
   * Find presets matching criteria
   */
  findPresets(criteria: LobbyFilterCriteria): FilterPreset[] {
    return Array.from(this.presets.values()).filter(preset =>
      this.criteriaMatch(preset.criteria, criteria)
    );
  }

  /**
   * Get popular presets (sorted by usage count)
   */
  getPopularPresets(limit = 10): FilterPreset[] {
    return Array.from(this.presets.values())
      .filter(preset => preset.isPublic)
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, limit);
  }

  /**
   * Import presets from external source
   */
  importPresets(presets: FilterPreset[]): void {
    presets.forEach(preset => {
      if (!this.presets.has(preset.id)) {
        this.presets.set(preset.id, preset);
      }
    });
    this.saveToStorage();
  }

  /**
   * Export presets for sharing
   */
  exportPresets(userId?: string): FilterPreset[] {
    if (userId) {
      // Export user's saved searches and public presets
      return [
        ...Array.from(this.presets.values()).filter(p => p.isPublic),
        ...Array.from(this.savedSearches.values()).filter(s => s.userId === userId),
      ];
    }

    // Export only public presets
    return Array.from(this.presets.values()).filter(p => p.isPublic);
  }

  // Private methods
  private initializeDefaultPresets(): void {
    DEFAULT_PRESETS.forEach((presetData, index) => {
      const preset: FilterPreset = {
        ...presetData,
        id: `default-${index + 1}`,
        createdAt: new Date(),
        usageCount: 0,
      };
      this.presets.set(preset.id, preset);
    });
  }

  private loadFromStorage(): void {
    try {
      // Load saved searches
      const savedSearchesData = localStorage.getItem('lobby-saved-searches');
      if (savedSearchesData) {
        const searches: SavedSearch[] = JSON.parse(savedSearchesData);
        searches.forEach(search => {
          this.savedSearches.set(search.id, search);
          this.presets.set(search.id, search); // Also add to presets
        });
      }

      // Load recent presets
      const recentData = localStorage.getItem('lobby-recent-presets');
      if (recentData) {
        this.recentPresets = JSON.parse(recentData);
      }
    } catch (error) {
      console.warn('Failed to load presets from storage:', error);
    }
  }

  private saveToStorage(): void {
    try {
      // Save saved searches
      const savedSearches = Array.from(this.savedSearches.values());
      localStorage.setItem('lobby-saved-searches', JSON.stringify(savedSearches));

      // Save recent presets
      localStorage.setItem('lobby-recent-presets', JSON.stringify(this.recentPresets));
    } catch (error) {
      console.warn('Failed to save presets to storage:', error);
    }
  }

  private generateId(): string {
    return `preset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private addToRecent(preset: FilterPreset): void {
    // Remove if already exists
    this.recentPresets = this.recentPresets.filter(p => p.id !== preset.id);

    // Add to front
    this.recentPresets.unshift(preset);

    // Keep only last 10
    this.recentPresets = this.recentPresets.slice(0, 10);
  }

  private criteriaMatch(a: LobbyFilterCriteria, b: LobbyFilterCriteria): boolean {
    // Simple matching - in a real implementation, this would be more sophisticated
    return JSON.stringify(a) === JSON.stringify(b);
  }
}

// Singleton instance
export const filterPresetManager = FilterPresetManager.getInstance();

/**
 * Utility functions for filter presets
 */
export const presetUtils = {
  /**
   * Create a preset from current filter criteria
   */
  createPresetFromCriteria: (
    name: string,
    criteria: LobbyFilterCriteria,
    options?: { description?: string; isPublic?: boolean }
  ): Omit<FilterPreset, 'id' | 'createdAt' | 'usageCount'> => {
    return {
      name,
      criteria,
      description: options?.description,
      isPublic: options?.isPublic ?? false,
    };
  },

  /**
   * Validate preset name
   */
  validatePresetName: (name: string): { isValid: boolean; error?: string } => {
    if (!name || typeof name !== 'string') {
      return { isValid: false, error: 'Name is required' };
    }

    if (name.length < 3) {
      return { isValid: false, error: 'Name must be at least 3 characters' };
    }

    if (name.length > 50) {
      return { isValid: false, error: 'Name must be no more than 50 characters' };
    }

    return { isValid: true };
  },

  /**
   * Format preset for display
   */
  formatPresetForDisplay: (preset: FilterPreset): string => {
    let display = preset.name;

    if (preset.description) {
      display += ` - ${preset.description}`;
    }

    if (preset.usageCount > 0) {
      display += ` (${preset.usageCount} uses)`;
    }

    return display;
  },

  /**
   * Get preset usage statistics
   */
  getPresetUsageStats: (presets: FilterPreset[]): Array<{ name: string; usageCount: number }> => {
    return presets
      .filter(preset => preset.usageCount > 0)
      .map(preset => ({ name: preset.name, usageCount: preset.usageCount }))
      .sort((a, b) => b.usageCount - a.usageCount);
  },

  /**
   * Check if criteria is similar to a preset
   */
  isSimilarToPreset: (criteria: LobbyFilterCriteria, preset: FilterPreset, threshold = 0.8): boolean => {
    // Simple similarity check based on matching fields
    const criteriaKeys = Object.keys(criteria) as Array<keyof LobbyFilterCriteria>;
    const presetKeys = Object.keys(preset.criteria) as Array<keyof LobbyFilterCriteria>;

    const matchingKeys = criteriaKeys.filter(key =>
      presetKeys.includes(key) && criteria[key] === preset.criteria[key]
    );

    return matchingKeys.length / Math.max(criteriaKeys.length, presetKeys.length) >= threshold;
  },

  /**
   * Suggest preset name based on criteria
   */
  suggestPresetName: (criteria: LobbyFilterCriteria): string => {
    const parts: string[] = [];

    if (criteria.searchQuery) {
      parts.push(`Search: ${criteria.searchQuery}`);
    }

    if (criteria.status?.length === 1) {
      parts.push(`${criteria.status[0]} games`);
    } else if (criteria.status?.length) {
      parts.push('Mixed status');
    }

    if (criteria.minCapacity && criteria.maxCapacity) {
      parts.push(`${criteria.minCapacity}-${criteria.maxCapacity} players`);
    } else if (criteria.minCapacity) {
      parts.push(`Min ${criteria.minCapacity} players`);
    } else if (criteria.maxCapacity) {
      parts.push(`Max ${criteria.maxCapacity} players`);
    }

    if (criteria.isPrivate) {
      parts.push('Private only');
    }

    return parts.length > 0 ? parts.join(', ') : 'Custom Filter';
  },
};