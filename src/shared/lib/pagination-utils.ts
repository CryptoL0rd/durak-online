/**
 * Pagination utilities for handling paginated data
 */

// Pagination configuration interface
export interface PaginationConfig {
  /** Current page number (1-based) */
  currentPage: number;
  /** Number of items per page */
  pageSize: number;
  /** Total number of items */
  totalItems: number;
  /** Number of page buttons to show */
  maxPageButtons?: number;
}

// Pagination metadata
export interface PaginationMetadata {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startIndex: number;
  endIndex: number;
  startPage: number;
  endPage: number;
}

// Sorting configuration
export interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
}

// Pagination hook return type
export interface UsePaginationReturn {
  metadata: PaginationMetadata;
  goToPage: (page: number) => void;
  goToNextPage: () => void;
  goToPreviousPage: () => void;
  goToFirstPage: () => void;
  goToLastPage: () => void;
  changePageSize: (size: number) => void;
  getPageNumbers: () => number[];
  canGoNext: boolean;
  canGoPrevious: boolean;
}

// Sorting hook return type
export interface UseSortingReturn<T> {
  sortedData: T[];
  sortConfig: SortConfig | null;
  sortBy: (field: keyof T) => void;
  toggleSort: (field: keyof T) => void;
  clearSort: () => void;
}

/**
 * Calculate pagination metadata
 */
export function calculatePaginationMetadata(config: PaginationConfig): PaginationMetadata {
  const { currentPage, pageSize, totalItems, maxPageButtons = 5 } = config;

  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const safeCurrentPage = Math.max(1, Math.min(currentPage, totalPages));

  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  // Calculate page range for pagination buttons
  const halfButtons = Math.floor(maxPageButtons / 2);
  let startPage = Math.max(1, safeCurrentPage - halfButtons);
  let endPage = Math.min(totalPages, startPage + maxPageButtons - 1);

  // Adjust start page if we're near the end
  if (endPage - startPage + 1 < maxPageButtons) {
    startPage = Math.max(1, endPage - maxPageButtons + 1);
  }

  return {
    currentPage: safeCurrentPage,
    pageSize,
    totalItems,
    totalPages,
    hasNextPage: safeCurrentPage < totalPages,
    hasPreviousPage: safeCurrentPage > 1,
    startIndex,
    endIndex,
    startPage,
    endPage,
  };
}

/**
 * Get array of page numbers for pagination buttons
 */
export function getPageNumbers(metadata: PaginationMetadata): number[] {
  const pages: number[] = [];

  for (let i = metadata.startPage; i <= metadata.endPage; i++) {
    pages.push(i);
  }

  return pages;
}

/**
 * Validate page number
 */
export function isValidPageNumber(page: number, metadata: PaginationMetadata): boolean {
  return Number.isInteger(page) && page >= 1 && page <= metadata.totalPages;
}

/**
 * Calculate offset for API requests (0-based)
 */
export function calculateOffset(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}

/**
 * Create pagination parameters for API requests
 */
export function createPaginationParams(
  page: number,
  pageSize: number
): { page: number; limit: number; offset: number } {
  const offset = calculateOffset(page, pageSize);

  return {
    page,
    limit: pageSize,
    offset,
  };
}

/**
 * Parse pagination from API response
 */
export function parsePaginationFromResponse(
  response: any,
  pageSize: number
): PaginationMetadata | null {
  if (!response || typeof response !== 'object') {
    return null;
  }

  const totalItems = response.totalCount || response.total || 0;
  const currentPage = response.currentPage || response.page || 1;

  return calculatePaginationMetadata({
    currentPage,
    pageSize,
    totalItems,
  });
}

/**
 * Default pagination configurations
 */
export const PAGINATION_PRESETS = {
  small: { pageSize: 10, maxPageButtons: 3 },
  medium: { pageSize: 20, maxPageButtons: 5 },
  large: { pageSize: 50, maxPageButtons: 7 },
  xlarge: { pageSize: 100, maxPageButtons: 10 },
} as const;

/**
 * Common page size options
 */
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

/**
 * Pagination utility functions
 */
export const paginationUtils = {
  /**
   * Get pagination info text
   */
  getPaginationInfo: (metadata: PaginationMetadata): string => {
    if (metadata.totalItems === 0) {
      return 'No items';
    }

    const { currentPage, totalPages, startIndex, endIndex, totalItems } = metadata;

    if (totalPages === 1) {
      return `Showing all ${totalItems} items`;
    }

    return `Showing ${startIndex + 1}-${endIndex} of ${totalItems} items (Page ${currentPage} of ${totalPages})`;
  },

  /**
   * Check if pagination is needed
   */
  needsPagination: (totalItems: number, pageSize: number): boolean => {
    return totalItems > pageSize;
  },

  /**
   * Get next page number
   */
  getNextPage: (currentPage: number, totalPages: number): number | null => {
    return currentPage < totalPages ? currentPage + 1 : null;
  },

  /**
   * Get previous page number
   */
  getPreviousPage: (currentPage: number): number | null => {
    return currentPage > 1 ? currentPage - 1 : null;
  },

  /**
   * Clamp page number to valid range
   */
  clampPage: (page: number, totalPages: number): number => {
    return Math.max(1, Math.min(page, totalPages));
  },

  /**
   * Calculate total pages
   */
  calculateTotalPages: (totalItems: number, pageSize: number): number => {
    return Math.ceil(totalItems / pageSize) || 1;
  },
};