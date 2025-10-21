import React, { useEffect, useMemo, useCallback, useState } from 'react';
import { CardContainer } from '../shared/ui/Card';
import { Button } from '../shared/ui/Button';
import { JoinLobbyModal } from '../shared/ui/JoinLobbyModal';
import {
  LobbyListItem,
  LobbyStatus
} from '../entities/lobby/lib/types';
import {
  LobbyFilterCriteria,
  PaginationOptions,
  FilterResultMetadata,
  LobbySortField,
  SortOrder
} from '../entities/lobby/lib/filter-types';

export interface LobbyListProps {
  /** List of lobbies to display */
  lobbies: LobbyListItem[];
  /** Loading state */
  isLoading?: boolean;
  /** Error state */
  error?: string | null;
  /** Current filter criteria */
  filters: LobbyFilterCriteria;
  /** Pagination options */
  pagination: PaginationOptions;
  /** Filter result metadata */
  metadata?: FilterResultMetadata;
  /** Callback when filters change */
  onFiltersChange?: (criteria: LobbyFilterCriteria) => void;
  /** Callback when pagination changes */
  onPaginationChange?: (pagination: PaginationOptions) => void;
  /** Callback when lobby is selected */
  onLobbySelect?: (lobby: LobbyListItem) => void;
  /** Callback when lobby join is requested */
  onLobbyJoin?: (lobbyId: string, password?: string) => Promise<void>;
  /** External error state for join operations */
  joinError?: string | null;
  /** External joining state */
  isJoining?: boolean;
  /** Whether to show filters */
  showFilters?: boolean;
  /** Whether to show pagination */
  showPagination?: boolean;
  /** Compact mode for smaller spaces */
  compact?: boolean;
  /** Empty state message */
  emptyMessage?: string;
  /** CSS class name */
  className?: string;
}

// Status badge component
const LobbyStatusBadge = React.memo(({ status }: { status: LobbyStatus }) => {
  const statusConfig = useMemo(() => ({
    [LobbyStatus.WAITING]: { label: 'Waiting', className: 'status-waiting' },
    [LobbyStatus.IN_GAME]: { label: 'In Game', className: 'status-in-game' },
    [LobbyStatus.FINISHED]: { label: 'Finished', className: 'status-finished' },
    [LobbyStatus.CLOSED]: { label: 'Closed', className: 'status-closed' },
  }), []);

  const config = statusConfig[status];

  return (
    <span className={`lobby-status-badge ${config.className}`}>
      {config.label}
    </span>
  );
});

// Individual lobby card component
const LobbyCard = React.memo(({
  lobby,
  onSelect,
  onJoin,
  compact = false
}: {
  lobby: LobbyListItem;
  onSelect?: (lobby: LobbyListItem) => void;
  onJoin?: (lobby: LobbyListItem) => void;
  compact?: boolean;
}) => {
  const capacityPercentage = useMemo(() =>
    (lobby.current_players / lobby.capacity) * 100,
    [lobby.current_players, lobby.capacity]
  );

  const isFull = useMemo(() =>
    lobby.current_players >= lobby.capacity,
    [lobby.current_players, lobby.capacity]
  );

  const isAlmostFull = useMemo(() =>
    capacityPercentage >= 80,
    [capacityPercentage]
  );

  const handleSelect = useCallback(() => {
    onSelect?.(lobby);
  }, [onSelect, lobby]);

  const handleJoin = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onJoin?.(lobby);
  }, [onJoin, lobby]);

  return (
    <CardContainer
      className={`lobby-card ${compact ? 'compact' : ''} ${isFull ? 'full' : ''}`}
      onClick={handleSelect}
    >
      <div className="lobby-header">
        <div className="lobby-info">
          <h3 className="lobby-name">{lobby.name}</h3>
          <LobbyStatusBadge status={lobby.status} />
        </div>

        {!compact && (
          <div className="lobby-privacy">
            {lobby.is_private && (
              <span className="privacy-indicator" title="Private lobby">
                🔒
              </span>
            )}
          </div>
        )}
      </div>

      <div className="lobby-details">
        <div className="lobby-capacity">
          <div className="capacity-info">
            <span className="player-count">
              {lobby.current_players}/{lobby.capacity} players
            </span>
            <div className="capacity-bar">
              <div
                className={`capacity-fill ${isAlmostFull ? 'almost-full' : ''} ${isFull ? 'full' : ''}`}
                style={{ width: `${Math.min(capacityPercentage, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {!compact && (
          <div className="lobby-meta">
            <span className="created-by">by {lobby.created_by}</span>
            <span className="created-at">
              {new Date(lobby.created_at).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>

      <div className="lobby-actions">
        <Button
          variant={isFull ? 'secondary' : 'primary'}
          size={compact ? 'sm' : 'md'}
          disabled={isFull}
          onClick={handleJoin}
        >
          {isFull ? 'Full' : 'Join Lobby'}
        </Button>
      </div>
    </CardContainer>
  );
});

// Loading skeleton component
function LobbyListSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`lobby-list-skeleton ${compact ? 'compact' : ''}`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <CardContainer key={index} className="lobby-card-skeleton">
          <div className="skeleton-header">
            <div className="skeleton-title" />
            <div className="skeleton-badge" />
          </div>
          <div className="skeleton-details">
            <div className="skeleton-capacity" />
            <div className="skeleton-meta" />
          </div>
          <div className="skeleton-actions" />
        </CardContainer>
      ))}
    </div>
  );
}

// Empty state component
function LobbyListEmpty({
  message = 'No lobbies found',
  onClearFilters
}: {
  message?: string;
  onClearFilters?: () => void;
}) {
  return (
    <div className="lobby-list-empty">
      <div className="empty-icon">🎮</div>
      <h3 className="empty-title">No Lobbies Found</h3>
      <p className="empty-message">{message}</p>
      {onClearFilters && (
        <Button variant="secondary" onClick={onClearFilters}>
          Clear Filters
        </Button>
      )}
    </div>
  );
}

// Pagination component
function Pagination({
  pagination,
  metadata,
  onPageChange,
  compact = false
}: {
  pagination: PaginationOptions;
  metadata?: FilterResultMetadata;
  onPageChange: (page: number) => void;
  compact?: boolean;
}) {
  if (!metadata || metadata.pageCount <= 1) {
    return null;
  }

  const { currentPage, pageCount, hasNextPage, hasPreviousPage } = metadata;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <div className={`pagination ${compact ? 'compact' : ''}`}>
      <div className="pagination-info">
        Showing page {currentPage} of {pageCount}
        {metadata.totalCount > 0 && (
          <span className="total-count">
            ({metadata.filteredCount} of {metadata.totalCount} lobbies)
          </span>
        )}
      </div>

      <div className="pagination-controls">
        <Button
          variant="secondary"
          size="sm"
          disabled={!hasPreviousPage}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </Button>

        <div className="page-numbers">
          {pages.map(page => (
            <button
              key={page}
              className={`page-number ${page === currentPage ? 'active' : ''}`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          ))}
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={!hasNextPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

// Sorting controls component
function SortingControls({
  criteria,
  onSortChange,
  compact = false
}: {
  criteria: LobbyFilterCriteria;
  onSortChange: (sortBy: LobbySortField, sortOrder?: SortOrder) => void;
  compact?: boolean;
}) {
  const sortOptions = [
    { field: LobbySortField.CREATED_AT, label: 'Newest First', order: SortOrder.DESC },
    { field: LobbySortField.CREATED_AT, label: 'Oldest First', order: SortOrder.ASC },
    { field: LobbySortField.NAME, label: 'Name A-Z', order: SortOrder.ASC },
    { field: LobbySortField.NAME, label: 'Name Z-A', order: SortOrder.DESC },
    { field: LobbySortField.CAPACITY, label: 'Capacity', order: SortOrder.ASC },
    { field: LobbySortField.CURRENT_PLAYERS, label: 'Most Players', order: SortOrder.DESC },
  ];

  return (
    <div className={`sorting-controls ${compact ? 'compact' : ''}`}>
      <label className="sorting-label">Sort by:</label>
      <div className="sort-buttons">
        {sortOptions.map(option => (
          <button
            key={`${option.field}-${option.order}`}
            className={`sort-button ${criteria.sortBy === option.field && criteria.sortOrder === option.order ? 'active' : ''}`}
            onClick={() => onSortChange(option.field, option.order)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// Main LobbyList component
export function LobbyList({
  lobbies,
  isLoading = false,
  error = null,
  filters,
  pagination,
  metadata,
  onFiltersChange,
  onPaginationChange,
  onLobbySelect,
  onLobbyJoin,
  showFilters = false,
  showPagination = true,
  compact = false,
  emptyMessage = 'No lobbies match your current filters. Try adjusting your search criteria.',
  className = '',
  joinError: externalJoinError,
  isJoining: externalIsJoining,
}: LobbyListProps) {
  // Modal state
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [selectedLobby, setSelectedLobby] = useState<LobbyListItem | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  // Modal handlers
  const handleOpenJoinModal = useCallback((lobby: LobbyListItem) => {
    setSelectedLobby(lobby);
    setJoinError(null);
    setIsJoinModalOpen(true);
  }, []);

  const handleCloseJoinModal = useCallback(() => {
    setIsJoinModalOpen(false);
    setSelectedLobby(null);
    setJoinError(null);
    setIsJoining(false);
  }, []);

  const handleJoinLobby = useCallback(async (lobbyId: string, password?: string) => {
    if (!selectedLobby) return;

    // Use external state if provided, otherwise use local state
    const currentIsJoining = externalIsJoining ?? isJoining;
    const currentJoinError = externalJoinError ?? joinError;

    // If using external state, don't manage local state
    if (externalIsJoining !== undefined || externalJoinError !== undefined) {
      try {
        if (onLobbyJoin) {
          await onLobbyJoin(lobbyId, password);
          handleCloseJoinModal();
        }
      } catch (error) {
        // Error is handled by parent component
        console.error('Join lobby error:', error);
      }
      return;
    }

    // Use local state management
    setIsJoining(true);
    setJoinError(null);

    try {
      if (onLobbyJoin) {
        await onLobbyJoin(lobbyId, password);
        handleCloseJoinModal();
      }
    } catch (error) {
      setJoinError(error instanceof Error ? error.message : 'Failed to join lobby');
    } finally {
      setIsJoining(false);
    }
  }, [selectedLobby, onLobbyJoin, handleCloseJoinModal, externalIsJoining, externalJoinError, isJoining, joinError]);

  // Handle sort changes
  const handleSortChange = (sortBy: LobbySortField, sortOrder: SortOrder = SortOrder.ASC) => {
    onFiltersChange?.({ ...filters, sortBy, sortOrder });
  };

  // Handle page changes
  const handlePageChange = (page: number) => {
    onPaginationChange?.({ ...pagination, page });
  };

  // Handle filter changes
  const handleFiltersChange = (newFilters: LobbyFilterCriteria) => {
    onFiltersChange?.(newFilters);
    // Reset to first page when filters change
    onPaginationChange?.({ ...pagination, page: 1 });
  };

  // Handle clear filters
  const handleClearFilters = () => {
    handleFiltersChange({
      sortBy: LobbySortField.CREATED_AT,
      sortOrder: SortOrder.DESC,
    });
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className={`lobby-list ${compact ? 'compact' : ''} ${className}`}>
        <LobbyListSkeleton compact={compact} />
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className={`lobby-list-error ${compact ? 'compact' : ''} ${className}`}>
        <div className="error-icon">⚠️</div>
        <h3 className="error-title">Error Loading Lobbies</h3>
        <p className="error-message">{error}</p>
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  // Show empty state
  if (lobbies.length === 0) {
    return (
      <div className={`lobby-list ${compact ? 'compact' : ''} ${className}`}>
        <LobbyListEmpty
          message={emptyMessage}
          onClearFilters={handleClearFilters}
        />
      </div>
    );
  }

  return (
    <div className={`lobby-list ${compact ? 'compact' : ''} ${className}`}>
      {/* Results header */}
      <div className="lobby-list-header">
        <div className="results-info">
          <h2 className="results-title">Available Lobbies</h2>
          {metadata && (
            <span className="results-count">
              {metadata.filteredCount} of {metadata.totalCount} lobbies
            </span>
          )}
        </div>

        <SortingControls
          criteria={filters}
          onSortChange={handleSortChange}
          compact={compact}
        />
      </div>

      {/* Lobby grid */}
      <div className="lobby-grid">
        {lobbies.map(lobby => (
          <LobbyCard
            key={lobby.lobby_id}
            lobby={lobby}
            onSelect={onLobbySelect}
            onJoin={handleOpenJoinModal}
            compact={compact}
          />
        ))}
      </div>

      {/* Pagination */}
      {showPagination && metadata && (
        <Pagination
          pagination={pagination}
          metadata={metadata}
          onPageChange={handlePageChange}
          compact={compact}
        />
      )}

      {/* Join Lobby Modal */}
      <JoinLobbyModal
        isOpen={isJoinModalOpen}
        onClose={handleCloseJoinModal}
        lobby={selectedLobby}
        isJoining={externalIsJoining ?? isJoining}
        error={externalJoinError ?? joinError}
        onJoin={handleJoinLobby}
      />
    </div>
  );
}