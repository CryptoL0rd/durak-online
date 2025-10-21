/**
 * Lobby Discovery Page - Main page for finding and filtering lobbies
 * Integrates all filter components and real-time updates
 */

import React, { useEffect, useState, useCallback } from 'react';
import { LobbyFilterControls } from '../../shared/ui/LobbyFilterControls';
import { LobbyList } from '../../widgets/LobbyList';
import { useFilterStore } from '../../entities/lobby/lib/filter-store';
import { LobbySearchService } from '../../shared/api/lobby-search-service';
import { realTimeFilterService } from '../../shared/api/lobby-realtime-service';
import { filterPresetManager } from '../../shared/lib/filter-presets';
import { useFilterAnalytics } from '../../shared/lib/filter-analytics';
import { LobbyService } from '../../shared/api/lobby-service';
import {
  LobbyFilterCriteria,
  PaginationOptions,
  FilterResultMetadata,
  FilterPreset
} from '../../entities/lobby/lib/filter-types';
import { LobbyListItem } from '../../entities/lobby/lib/types';
import './lobby-discovery.css';

export function LobbyDiscoveryPage() {
  // State management
  const {
    criteria,
    setCriteria,
    updateCriteria,
    setPreset,
    setExpanded,
    isFiltersOpen,
    hasActiveFilters,
    getFilterSummary,
    addToSearchHistory,
  } = useFilterStore();

  const [lobbies, setLobbies] = useState<LobbyListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationOptions>({ page: 1, limit: 20 });
  const [metadata, setMetadata] = useState<FilterResultMetadata | undefined>();
  const [presets, setPresets] = useState<FilterPreset[]>([]);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [joinSuccess, setJoinSuccess] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Analytics tracking
  const analytics = useFilterAnalytics();

  // Load initial data and presets
  useEffect(() => {
    loadPresets();
    performSearch();

    // Initialize real-time updates
    realTimeFilterService.initialize(criteria).catch((error: Error) => {
      console.warn('Failed to initialize real-time filters:', error);
    });

    // Cleanup on unmount
    return () => {
      realTimeFilterService.disconnect();
    };
  }, []);

  // Reload when criteria changes
  useEffect(() => {
    performSearch();
  }, [criteria, pagination]);

  // Load filter presets
  const loadPresets = useCallback(async () => {
    try {
      const allPresets = [
        ...filterPresetManager.getAllPresets(),
        ...filterPresetManager.getPublicPresets(),
      ];

      // Remove duplicates
      const uniquePresets = allPresets.filter((preset, index, array) =>
        array.findIndex(p => p.id === preset.id) === index
      );

      setPresets(uniquePresets.slice(0, 8)); // Show top 8 presets
    } catch (error) {
      console.warn('Failed to load presets:', error);
    }
  }, []);

  // Perform search with current criteria
  const performSearch = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await LobbySearchService.searchLobbies(criteria, pagination, true);

      if (response.success && response.data) {
        setLobbies(response.data.lobbies);
        setMetadata(response.data.metadata);
        setLastUpdated(new Date());

        // Track successful search
        analytics.trackFilterApplied(criteria);

        // Add to search history if there's a search query
        if (criteria.searchQuery) {
          addToSearchHistory(criteria.searchQuery);
        }
      } else {
        setError(response.error || 'Search failed');
        setLobbies([]);

        // Track search with no results
        if (response.error?.includes('No lobbies found')) {
          analytics.trackNoResults(criteria);
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setError(errorMessage);
      setLobbies([]);

      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [criteria, pagination, analytics, addToSearchHistory]);

  // Handle filter changes
  const handleFiltersChange = useCallback((newCriteria: LobbyFilterCriteria) => {
    setCriteria(newCriteria);

    // Track filter changes
    if (hasActiveFilters !== useFilterStore.getState().hasActiveFilters) {
      analytics.trackFilterApplied(newCriteria);
    }
  }, [setCriteria, hasActiveFilters, analytics]);

  // Handle preset selection
  const handlePresetSelect = useCallback((preset: FilterPreset) => {
    setPreset(preset);
    analytics.trackPresetUsed(preset);
  }, [setPreset, analytics]);

  // Handle pagination changes
  const handlePaginationChange = useCallback((newPagination: PaginationOptions) => {
    setPagination(newPagination);
    analytics.trackPaginationUsed(newPagination.page, Math.ceil((metadata?.totalCount || 0) / newPagination.limit));
  }, [analytics, metadata]);

  // Handle lobby selection
  const handleLobbySelect = useCallback((lobby: LobbyListItem) => {
    // Navigate to lobby details or join lobby
    console.log('Selected lobby:', lobby);
  }, []);

  // Handle lobby join
  const handleLobbyJoin = useCallback(async (lobbyId: string, password?: string) => {
    setIsJoining(true);
    setJoinError(null);
    setJoinSuccess(null);

    try {
      // Call the lobby service to join
      const response = await LobbyService.joinLobby(lobbyId, password);

      if (response.success && response.data) {
        // Successfully joined lobby - show success feedback
        console.log('Successfully joined lobby:', response.data.lobby);

        // Show success message briefly
        setJoinSuccess(`Successfully joined "${response.data.lobby?.name || 'a lobby'}"!`);
        setJoinError(null);

        // Refresh the lobby list to show updated player counts
        performSearch();

        // Clear success message after 3 seconds
        setTimeout(() => {
          setJoinSuccess(null);
        }, 3000);

        // TODO: Navigate to lobby game page when it's implemented
        // For now, we stay on the discovery page with updated lobby list
      } else {
        // Handle specific error cases
        if (response.error) {
          // Map backend error codes to user-friendly messages
          let errorMessage = response.error;

          if (response.error.includes('LOBBY_NOT_FOUND')) {
            errorMessage = 'Lobby not found. It may have been closed.';
          } else if (response.error.includes('INCORRECT_PASSWORD')) {
            errorMessage = 'Incorrect password. Please check and try again.';
          } else if (response.error.includes('LOBBY_FULL')) {
            errorMessage = 'Lobby is full. Please choose another lobby.';
          } else if (response.error.includes('INVALID_LOBBY_STATUS')) {
            errorMessage = 'Lobby is not available to join at this time.';
          }

          setJoinError(errorMessage);
          throw new Error(errorMessage);
        } else {
          setJoinError('Failed to join lobby. Please try again.');
          throw new Error('Failed to join lobby');
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to join lobby';
      setJoinError(errorMessage);
      console.error('Join lobby error:', error);
      throw error; // Re-throw to let the modal handle it
    } finally {
      setIsJoining(false);
    }
  }, [performSearch]);

  // Handle search submission
  const handleSearch = useCallback((searchCriteria: LobbyFilterCriteria) => {
    setCriteria(searchCriteria);
    setPagination({ page: 1, limit: 20 }); // Reset to first page
  }, [setCriteria]);

  // Handle filter expansion toggle
  const handleExpandedChange = useCallback((expanded: boolean) => {
    setExpanded(expanded);
  }, [setExpanded]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    performSearch();
  }, [performSearch]);

  // Format last updated time
  const formatLastUpdated = useCallback((date: Date | null) => {
    if (!date) return '';

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);

    if (diffSeconds < 30) {
      return 'just now';
    } else if (diffMinutes < 1) {
      return `${diffSeconds} seconds ago`;
    } else if (diffMinutes < 60) {
      return `${diffMinutes} minutes ago`;
    } else {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  }, []);

  return (
    <div className="lobby-discovery-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">Discover Lobbies</h1>
          <p className="page-subtitle">
            Find the perfect Durak game to join
          </p>
        </div>

        <div className="header-actions">
          <button
            className="refresh-button"
            onClick={handleRefresh}
            disabled={isLoading}
            title="Refresh lobby list"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Refresh
          </button>
          {lastUpdated && (
            <div className="last-updated">
              <span className="last-updated-label">Updated:</span>
              <span className="last-updated-time">{formatLastUpdated(lastUpdated)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Filter Controls */}
      <div className="filter-section">
        <LobbyFilterControls
          criteria={criteria}
          onFiltersChange={handleFiltersChange}
          onSearch={handleSearch}
          presets={presets}
          onPresetSelect={handlePresetSelect}
          isExpanded={isFiltersOpen}
          onExpandedChange={handleExpandedChange}
          isLoading={isLoading}
          compact={false}
        />
      </div>

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="active-filters-summary">
          <div className="summary-content">
            <span className="summary-label">Active filters:</span>
            <span className="summary-text">{getFilterSummary()}</span>
          </div>
        </div>
      )}

      {/* Results Section */}
      <div className="results-section">
        <LobbyList
          lobbies={lobbies}
          isLoading={isLoading}
          error={error}
          filters={criteria}
          pagination={pagination}
          metadata={metadata}
          onFiltersChange={handleFiltersChange}
          onPaginationChange={handlePaginationChange}
          onLobbySelect={handleLobbySelect}
          onLobbyJoin={handleLobbyJoin}
          showFilters={false}
          showPagination={true}
          compact={false}
          emptyMessage="No lobbies match your current filters. Try adjusting your search criteria or create a new lobby."
        />
      </div>

      {/* Success Message */}
      {joinSuccess && (
        <div className="success-message">
          <div className="success-content">
            <span className="success-icon">✅</span>
            <span className="success-text">{joinSuccess}</span>
          </div>
        </div>
      )}

      {/* Real-time Status Indicator */}
      <div className="realtime-status">
        <div className={`status-indicator ${realTimeFilterService.isServiceConnected() ? 'connected' : 'disconnected'}`}>
          <div className="status-dot"></div>
          <span className="status-text">
            {realTimeFilterService.isServiceConnected() ? 'Live updates active' : 'Live updates unavailable'}
          </span>
        </div>
      </div>
    </div>
  );
}