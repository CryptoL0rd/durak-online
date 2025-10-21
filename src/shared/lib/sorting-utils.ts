/**
 * Sorting utilities for handling data sorting operations
 */

// Sorting configuration
export interface SortConfig<T = any> {
  field: keyof T;
  direction: 'asc' | 'desc';
  compareFn?: (a: T, b: T) => number;
}

// Sort option for UI components
export interface SortOption<T = any> {
  field: keyof T;
  label: string;
  compareFn?: (a: T, b: T) => number;
}

// Sorting utilities for different data types
export const sortComparers = {
  /**
   * String comparison (case-insensitive)
   */
  string: (a: any, b: any, direction: 'asc' | 'desc' = 'asc'): number => {
    const aStr = String(a || '').toLowerCase();
    const bStr = String(b || '').toLowerCase();

    if (direction === 'asc') {
      return aStr.localeCompare(bStr);
    } else {
      return bStr.localeCompare(aStr);
    }
  },

  /**
   * Number comparison
   */
  number: (a: any, b: any, direction: 'asc' | 'desc' = 'asc'): number => {
    const aNum = Number(a) || 0;
    const bNum = Number(b) || 0;

    if (direction === 'asc') {
      return aNum - bNum;
    } else {
      return bNum - aNum;
    }
  },

  /**
   * Date comparison
   */
  date: (a: any, b: any, direction: 'asc' | 'desc' = 'asc'): number => {
    const aDate = new Date(a);
    const bDate = new Date(b);

    // Handle invalid dates
    if (isNaN(aDate.getTime()) && isNaN(bDate.getTime())) {
      return 0;
    }
    if (isNaN(aDate.getTime())) {
      return direction === 'asc' ? 1 : -1;
    }
    if (isNaN(bDate.getTime())) {
      return direction === 'asc' ? -1 : 1;
    }

    if (direction === 'asc') {
      return aDate.getTime() - bDate.getTime();
    } else {
      return bDate.getTime() - aDate.getTime();
    }
  },

  /**
   * Boolean comparison
   */
  boolean: (a: any, b: any, direction: 'asc' | 'desc' = 'asc'): number => {
    const aBool = Boolean(a);
    const bBool = Boolean(b);

    if (direction === 'asc') {
      return aBool === bBool ? 0 : aBool ? 1 : -1;
    } else {
      return aBool === bBool ? 0 : aBool ? -1 : 1;
    }
  },

  /**
   * Generic comparison with automatic type detection
   */
  auto: (a: any, b: any, direction: 'asc' | 'desc' = 'asc'): number => {
    // Try to detect the best comparison method
    if (typeof a === 'number' && typeof b === 'number') {
      return sortComparers.number(a, b, direction);
    }

    if (typeof a === 'string' && typeof b === 'string') {
      return sortComparers.string(a, b, direction);
    }

    if (typeof a === 'boolean' && typeof b === 'boolean') {
      return sortComparers.boolean(a, b, direction);
    }

    // Try to parse as date
    const aDate = new Date(a);
    const bDate = new Date(b);

    if (!isNaN(aDate.getTime()) && !isNaN(bDate.getTime())) {
      return sortComparers.date(a, b, direction);
    }

    // Fallback to string comparison
    return sortComparers.string(String(a), String(b), direction);
  },
};

/**
 * Sort an array of objects by a specific field
 */
export function sortByField<T extends Record<string, any>>(
  data: T[],
  field: keyof T,
  direction: 'asc' | 'desc' = 'asc',
  customCompare?: (a: T, b: T) => number
): T[] {
  if (!data || data.length === 0) {
    return [];
  }

  const sorted = [...data];

  sorted.sort((a, b) => {
    const aValue = a[field];
    const bValue = b[field];

    if (customCompare) {
      return customCompare(a, b) * (direction === 'asc' ? 1 : -1);
    }

    return sortComparers.auto(aValue, bValue, direction);
  });

  return sorted;
}

/**
 * Multi-field sorting
 */
export function sortByMultipleFields<T extends Record<string, any>>(
  data: T[],
  sortConfigs: SortConfig<T>[]
): T[] {
  if (!data || data.length === 0 || !sortConfigs.length) {
    return data;
  }

  const sorted = [...data];

  sorted.sort((a, b) => {
    for (const config of sortConfigs) {
      const { field, direction, compareFn } = config;
      const aValue = a[field];
      const bValue = b[field];

      let comparison = 0;

      if (compareFn) {
        comparison = compareFn(a, b);
      } else {
        comparison = sortComparers.auto(aValue, bValue, direction);
      }

      if (comparison !== 0) {
        return comparison;
      }
    }

    return 0;
  });

  return sorted;
}

/**
 * Check if a field is sortable
 */
export function isFieldSortable<T extends Record<string, any>>(
  field: keyof T,
  data: T[]
): boolean {
  if (!data || data.length === 0) {
    return false;
  }

  const sampleValue = data[0]?.[field];

  // Consider a field sortable if it's not null/undefined and not an object/array
  return sampleValue != null && !Array.isArray(sampleValue) && typeof sampleValue !== 'object';
}

/**
 * Get default sort configuration for a field
 */
export function getDefaultSortConfig<T extends Record<string, any>>(
  field: keyof T
): SortConfig<T> {
  return {
    field,
    direction: 'asc',
  };
}

/**
 * Toggle sort direction
 */
export function toggleSortDirection(direction: 'asc' | 'desc'): 'asc' | 'desc' {
  return direction === 'asc' ? 'desc' : 'asc';
}

/**
 * Create sort configuration from field and direction
 */
export function createSortConfig<T extends Record<string, any>>(
  field: keyof T,
  direction: 'asc' | 'desc' = 'asc',
  compareFn?: (a: T, b: T) => number
): SortConfig<T> {
  return { field, direction, compareFn };
}

/**
 * Common sort options for different data types
 */
export const commonSortOptions = {
  /**
   * Sort options for lobby data
   */
  lobbies: [
    { field: 'name' as const, label: 'Name' },
    { field: 'capacity' as const, label: 'Capacity' },
    { field: 'current_players' as const, label: 'Players' },
    { field: 'created_at' as const, label: 'Created' },
    { field: 'status' as const, label: 'Status' },
  ],

  /**
   * Sort options for user data
   */
  users: [
    { field: 'display_name' as const, label: 'Name' },
    { field: 'created_at' as const, label: 'Joined' },
    { field: 'last_seen' as const, label: 'Last Seen' },
  ],

  /**
   * Sort options for generic lists
   */
  generic: [
    { field: 'name' as const, label: 'Name' },
    { field: 'created_at' as const, label: 'Created' },
    { field: 'updated_at' as const, label: 'Updated' },
  ],
} as const;

/**
 * Sorting utility functions
 */
export const sortingUtils = {
  /**
   * Create a comparison function for a specific field and direction
   */
  createFieldComparer: <T extends Record<string, any>>(
    field: keyof T,
    direction: 'asc' | 'desc' = 'asc'
  ): ((a: T, b: T) => number) => {
    return (a: T, b: T) => {
      const aValue = a[field];
      const bValue = b[field];
      return sortComparers.auto(aValue, bValue, direction);
    };
  },

  /**
   * Get sort indicator for UI display
   */
  getSortIndicator: (direction: 'asc' | 'desc'): string => {
    return direction === 'asc' ? '↑' : '↓';
  },

  /**
   * Check if sort config is active for a field
   */
  isSortActive: <T extends Record<string, any>>(
    field: keyof T,
    sortConfig: SortConfig<T> | null
  ): boolean => {
    return sortConfig?.field === field;
  },

  /**
   * Get next sort direction for a field
   */
  getNextSortDirection: <T extends Record<string, any>>(
    field: keyof T,
    currentSort: SortConfig<T> | null
  ): 'asc' | 'desc' => {
    if (!currentSort || currentSort.field !== field) {
      return 'asc';
    }
    return toggleSortDirection(currentSort.direction);
  },

  /**
   * Create sort configuration for API requests
   */
  createApiSortParams: <T extends Record<string, any>>(
    sortConfig: SortConfig<T>
  ): string => {
    return `${String(sortConfig.field)}:${sortConfig.direction}`;
  },

  /**
   * Parse sort configuration from API response
   */
  parseApiSortParams: <T extends Record<string, any>>(
    sortParam: string
  ): SortConfig<T> | null => {
    const [field, direction] = sortParam.split(':');
    if (!field || !direction) {
      return null;
    }

    return {
      field: field as keyof T,
      direction: direction as 'asc' | 'desc',
    };
  },
};