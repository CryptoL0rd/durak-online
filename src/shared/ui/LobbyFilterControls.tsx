import React, { useState, useCallback, useMemo } from 'react';
import { Input } from './Input';
import { Button } from './Button';
import {
  LobbyFilterCriteria,
  LobbySortField,
  SortOrder,
  FilterPreset
} from '../../entities/lobby/lib/filter-types';
import { LobbyStatus } from '../../entities/lobby/lib/types';

export interface LobbyFilterControlsProps {
  /** Current filter criteria */
  criteria: LobbyFilterCriteria;
  /** Callback when filters change */
  onFiltersChange: (criteria: LobbyFilterCriteria) => void;
  /** Callback when search is performed */
  onSearch?: (criteria: LobbyFilterCriteria) => void;
  /** Available filter presets */
  presets?: FilterPreset[];
  /** Callback when preset is selected */
  onPresetSelect?: (preset: FilterPreset) => void;
  /** Whether filters are expanded */
  isExpanded?: boolean;
  /** Callback when expand state changes */
  onExpandedChange?: (expanded: boolean) => void;
  /** Loading state */
  isLoading?: boolean;
  /** Compact mode for smaller spaces */
  compact?: boolean;
  /** CSS class name */
  className?: string;
}

// Status options for the filter dropdown
const STATUS_OPTIONS = [
  { value: LobbyStatus.WAITING, label: 'Waiting for Players' },
  { value: LobbyStatus.IN_GAME, label: 'In Game' },
  { value: LobbyStatus.FINISHED, label: 'Finished' },
  { value: LobbyStatus.CLOSED, label: 'Closed' },
];

// Capacity options for quick selection
const CAPACITY_OPTIONS = [2, 3, 4, 5, 6];

// Sort options
const SORT_OPTIONS = [
  { value: LobbySortField.CREATED_AT, label: 'Newest First' },
  { value: LobbySortField.CREATED_AT, label: 'Oldest First', order: SortOrder.ASC },
  { value: LobbySortField.NAME, label: 'Name A-Z' },
  { value: LobbySortField.NAME, label: 'Name Z-A', order: SortOrder.DESC },
  { value: LobbySortField.CAPACITY, label: 'Capacity (Low to High)' },
  { value: LobbySortField.CAPACITY, label: 'Capacity (High to Low)', order: SortOrder.DESC },
  { value: LobbySortField.CURRENT_PLAYERS, label: 'Most Players' },
  { value: LobbySortField.CURRENT_PLAYERS, label: 'Least Players', order: SortOrder.ASC },
];

export function LobbyFilterControls({
  criteria,
  onFiltersChange,
  onSearch,
  presets = [],
  onPresetSelect,
  isExpanded = false,
  onExpandedChange,
  isLoading = false,
  compact = false,
  className = '',
}: LobbyFilterControlsProps) {
  // Local state for form inputs
  const [localCriteria, setLocalCriteria] = useState<LobbyFilterCriteria>(criteria);
  const [searchQuery, setSearchQuery] = useState(criteria.searchQuery || '');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Update local criteria when props change
  React.useEffect(() => {
    setLocalCriteria(criteria);
    setSearchQuery(criteria.searchQuery || '');
  }, [criteria]);

  // Popular search suggestions (could be fetched from API in real app)
  const POPULAR_SEARCHES = [
    'Beginner Friendly',
    'Fast Games',
    'Casual',
    'Competitive',
    'Private',
    'Public',
    '2 Players',
    '3 Players',
    '4 Players',
    '6 Players',
    'Quick Match',
    'Long Game'
  ];

  // Handle search query change with debounced search
  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    const newCriteria = { ...localCriteria, searchQuery: value || undefined };
    setLocalCriteria(newCriteria);

    // Generate suggestions based on input
    if (value.length > 0) {
      const filteredSuggestions = POPULAR_SEARCHES.filter(suggestion =>
        suggestion.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);
      setSuggestions(filteredSuggestions);
      setShowSuggestions(filteredSuggestions.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }

    // Auto-search as user types (debounced)
    if (onSearch) {
      // Clear existing timeout
      if ((handleSearchChange as any).timeoutId) {
        clearTimeout((handleSearchChange as any).timeoutId);
      }

      // Set new timeout for debounced search
      (handleSearchChange as any).timeoutId = setTimeout(() => {
        onSearch(newCriteria);
      }, 300); // 300ms debounce
    }
  }, [localCriteria, onSearch]);

  // Handle search submission
  const handleSearch = useCallback(() => {
    onFiltersChange(localCriteria);
    onSearch?.(localCriteria);
  }, [localCriteria, onFiltersChange, onSearch]);

  // Handle suggestion selection
  const handleSuggestionSelect = useCallback((suggestion: string) => {
    setSearchQuery(suggestion);
    const newCriteria = { ...localCriteria, searchQuery: suggestion };
    setLocalCriteria(newCriteria);
    setShowSuggestions(false);
    onFiltersChange(newCriteria);
    onSearch?.(newCriteria);
  }, [localCriteria, onFiltersChange, onSearch]);

  // Handle input focus
  const handleInputFocus = useCallback(() => {
    if (searchQuery.length > 0 && suggestions.length > 0) {
      setShowSuggestions(true);
    }
  }, [searchQuery, suggestions]);

  // Handle input blur with delay to allow clicking suggestions
  const handleInputBlur = useCallback(() => {
    setTimeout(() => setShowSuggestions(false), 150);
  }, []);

  // Handle status filter change
  const handleStatusChange = useCallback((status: LobbyStatus, checked: boolean) => {
    const currentStatus = localCriteria.status || [];
    const newStatus = checked
      ? [...currentStatus, status]
      : currentStatus.filter(s => s !== status);

    const newCriteria = {
      ...localCriteria,
      status: newStatus.length > 0 ? newStatus : undefined
    };
    setLocalCriteria(newCriteria);
    onFiltersChange(newCriteria);
  }, [localCriteria, onFiltersChange]);

  // Handle capacity range change
  const handleCapacityChange = useCallback((field: 'minCapacity' | 'maxCapacity', value?: number) => {
    const newCriteria = {
      ...localCriteria,
      [field]: value,
      // Clear range if both are empty
      capacityRange: (localCriteria.minCapacity || value) && (localCriteria.maxCapacity || value)
        ? [localCriteria.minCapacity || value || 0, localCriteria.maxCapacity || value || 0] as [number, number]
        : undefined
    };
    setLocalCriteria(newCriteria);
    onFiltersChange(newCriteria);
  }, [localCriteria, onFiltersChange]);

  // Handle privacy toggle
  const handlePrivacyChange = useCallback((isPrivate?: boolean) => {
    const newCriteria = {
      ...localCriteria,
      isPrivate: isPrivate
    };
    setLocalCriteria(newCriteria);
    onFiltersChange(newCriteria);
  }, [localCriteria, onFiltersChange]);

  // Handle sort change
  const handleSortChange = useCallback((sortBy: LobbySortField, sortOrder: SortOrder = SortOrder.ASC) => {
    const newCriteria = { ...localCriteria, sortBy, sortOrder };
    setLocalCriteria(newCriteria);
    onFiltersChange(newCriteria);
  }, [localCriteria, onFiltersChange]);

  // Handle preset selection
  const handlePresetSelect = useCallback((preset: FilterPreset) => {
    setLocalCriteria(preset.criteria);
    setSearchQuery(preset.criteria.searchQuery || '');
    onFiltersChange(preset.criteria);
    onPresetSelect?.(preset);
  }, [onFiltersChange, onPresetSelect]);

  // Handle clear all filters
  const handleClearFilters = useCallback(() => {
    const clearedCriteria: LobbyFilterCriteria = {
      sortBy: LobbySortField.CREATED_AT,
      sortOrder: SortOrder.DESC
    };
    setLocalCriteria(clearedCriteria);
    setSearchQuery('');
    onFiltersChange(clearedCriteria);
  }, [onFiltersChange]);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return !!(
      localCriteria.searchQuery ||
      localCriteria.status?.length ||
      localCriteria.minCapacity !== undefined ||
      localCriteria.maxCapacity !== undefined ||
      localCriteria.minPlayers !== undefined ||
      localCriteria.maxPlayers !== undefined ||
      localCriteria.isPrivate !== undefined ||
      localCriteria.gameSettings ||
      localCriteria.createdAfter ||
      localCriteria.createdBefore ||
      localCriteria.createdBy
    );
  }, [localCriteria]);

  // Toggle expanded state
  const toggleExpanded = useCallback(() => {
    onExpandedChange?.(!isExpanded);
  }, [isExpanded, onExpandedChange]);

  return (
    <div className={`lobby-filter-controls ${compact ? 'compact' : ''} ${className}`}>
      {/* Search Section */}
      <div className="filter-section search-section">
        <div className="search-input-container">
          <div className="search-input-wrapper">
            <Input
              placeholder="Search lobbies by name..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              startIcon={
                <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              }
              endIcon={
                searchQuery ? (
                  <button
                    className="clear-search-btn"
                    onClick={() => handleSearchChange('')}
                    type="button"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                ) : null
              }
              fullWidth
              size={compact ? 'sm' : 'md'}
              disabled={isLoading}
            />

            {/* Search Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="search-suggestions">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    className="search-suggestion-item"
                    onClick={() => handleSuggestionSelect(suggestion)}
                    type="button"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="suggestion-icon">
                      <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button
            onClick={handleSearch}
            disabled={isLoading}
            size={compact ? 'sm' : 'md'}
          >
            Search
          </Button>
        </div>
      </div>

      {/* Quick Filters Bar */}
      <div className="filter-section quick-filters">
        <div className="filter-group">
          <label className="filter-label">Quick Filters:</label>

          {/* Capacity Quick Select */}
          <div className="capacity-quick-select">
            {CAPACITY_OPTIONS.map(capacity => (
              <button
                key={capacity}
                className={`capacity-btn ${localCriteria.minCapacity === capacity || localCriteria.maxCapacity === capacity ? 'active' : ''}`}
                onClick={() => {
                  const isActive = localCriteria.minCapacity === capacity || localCriteria.maxCapacity === capacity;
                  handleCapacityChange('minCapacity', isActive ? undefined : capacity);
                  handleCapacityChange('maxCapacity', isActive ? undefined : capacity);
                }}
                type="button"
                disabled={isLoading}
              >
                {capacity} players
              </button>
            ))}
          </div>

          {/* Privacy Toggle */}
          <button
            className={`privacy-toggle ${localCriteria.isPrivate === true ? 'private' : localCriteria.isPrivate === false ? 'public' : ''}`}
            onClick={() => {
              if (localCriteria.isPrivate === undefined) {
                handlePrivacyChange(true);
              } else if (localCriteria.isPrivate === true) {
                handlePrivacyChange(false);
              } else {
                handlePrivacyChange(undefined);
              }
            }}
            type="button"
            disabled={isLoading}
          >
            {localCriteria.isPrivate === true ? 'Private Only' : localCriteria.isPrivate === false ? 'Public Only' : 'All Games'}
          </button>
        </div>
      </div>

      {/* Expandable Advanced Filters */}
      {isExpanded && (
        <div className="filter-section advanced-filters">
          {/* Status Filter */}
          <div className="filter-group">
            <label className="filter-label">Game Status:</label>
            <div className="status-checkboxes">
              {STATUS_OPTIONS.map(option => (
                <label key={option.value} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={localCriteria.status?.includes(option.value) || false}
                    onChange={(e) => handleStatusChange(option.value, e.target.checked)}
                    disabled={isLoading}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>

          {/* Capacity Range */}
          <div className="filter-group">
            <label className="filter-label">Capacity Range:</label>
            <div className="capacity-range-inputs">
              <Input
                type="number"
                placeholder="Min"
                min={2}
                max={6}
                value={localCriteria.minCapacity || ''}
                onChange={(e) => handleCapacityChange('minCapacity', parseInt(e.target.value) || undefined)}
                size="sm"
                disabled={isLoading}
              />
              <span className="range-separator">to</span>
              <Input
                type="number"
                placeholder="Max"
                min={2}
                max={6}
                value={localCriteria.maxCapacity || ''}
                onChange={(e) => handleCapacityChange('maxCapacity', parseInt(e.target.value) || undefined)}
                size="sm"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Sort Options */}
          <div className="filter-group">
            <label className="filter-label">Sort By:</label>
            <div className="sort-options">
              {SORT_OPTIONS.map(option => (
                <button
                  key={`${option.value}-${option.order || 'asc'}`}
                  className={`sort-btn ${localCriteria.sortBy === option.value && localCriteria.sortOrder === (option.order || SortOrder.ASC) ? 'active' : ''}`}
                  onClick={() => handleSortChange(option.value, option.order || SortOrder.ASC)}
                  type="button"
                  disabled={isLoading}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filter Actions */}
      <div className="filter-section filter-actions">
        <div className="actions-left">
          <Button
            variant="secondary"
            size={compact ? 'sm' : 'md'}
            onClick={toggleExpanded}
            disabled={isLoading}
          >
            {isExpanded ? 'Less Filters' : 'More Filters'}
          </Button>

          {hasActiveFilters && (
            <Button
              variant="secondary"
              size={compact ? 'sm' : 'md'}
              onClick={handleClearFilters}
              disabled={isLoading}
            >
              Clear All
            </Button>
          )}
        </div>

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <div className="active-filters-summary">
            <span className="summary-text">
              {Object.keys(localCriteria).length - (localCriteria.sortBy ? 1 : 0)} filters active
            </span>
          </div>
        )}
      </div>

      {/* Filter Presets */}
      {presets.length > 0 && (
        <div className="filter-section filter-presets">
          <label className="filter-label">Quick Presets:</label>
          <div className="preset-buttons">
            {presets.slice(0, 5).map(preset => (
              <Button
                key={preset.id}
                variant="secondary"
                size="sm"
                onClick={() => handlePresetSelect(preset)}
                disabled={isLoading}
                title={preset.description}
              >
                {preset.name}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}