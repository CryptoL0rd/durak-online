import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Input } from './Input';
import { LobbyListItem, LobbyStatus } from '../../entities/lobby/lib/types';

export interface JoinLobbyModalProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Callback when modal is closed */
  onClose: () => void;
  /** Lobby to join */
  lobby: LobbyListItem | null;
  /** Whether join operation is in progress */
  isJoining?: boolean;
  /** Error message from join operation */
  error?: string | null;
  /** Callback when user confirms join */
  onJoin: (lobbyId: string, password?: string) => void;
}

/**
 * Modal component for joining lobbies with password protection
 */
export function JoinLobbyModal({
  isOpen,
  onClose,
  lobby,
  isJoining = false,
  error = null,
  onJoin
}: JoinLobbyModalProps) {
  const [password, setPassword] = useState('');
  const [rememberPassword, setRememberPassword] = useState(false);

  // Reset password when modal opens/closes or lobby changes
  React.useEffect(() => {
    if (isOpen && lobby) {
      setPassword('');
    }
  }, [isOpen, lobby]);

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!lobby || isJoining) return;

    // Store password in session storage if remember is checked
    if (rememberPassword && password) {
      sessionStorage.setItem(`lobby_password_${lobby.lobby_id}`, password);
    }

    onJoin(lobby.lobby_id, lobby.is_private ? password : undefined);
  };

  // Handle one-click join for public lobbies
  const handleQuickJoin = () => {
    if (!lobby || isJoining || lobby.is_private) return;

    onJoin(lobby.lobby_id, undefined);
  };

  // Load remembered password on modal open
  React.useEffect(() => {
    if (isOpen && lobby?.is_private) {
      const rememberedPassword = sessionStorage.getItem(`lobby_password_${lobby.lobby_id}`);
      if (rememberedPassword) {
        setPassword(rememberedPassword);
        setRememberPassword(true);
      }
    }
  }, [isOpen, lobby]);

  // Handle modal close
  const handleClose = () => {
    if (!isJoining) {
      onClose();
    }
  };

  // Get status badge configuration
  const getStatusConfig = (status: LobbyStatus) => {
    const configs = {
      [LobbyStatus.WAITING]: { label: 'Waiting for Players', className: 'status-waiting' },
      [LobbyStatus.IN_GAME]: { label: 'Game in Progress', className: 'status-in-game' },
      [LobbyStatus.FINISHED]: { label: 'Game Finished', className: 'status-finished' },
      [LobbyStatus.CLOSED]: { label: 'Lobby Closed', className: 'status-closed' },
    };
    return configs[status] || configs[LobbyStatus.WAITING];
  };

  // Calculate capacity percentage
  const capacityPercentage = lobby
    ? Math.round((lobby.current_players / lobby.capacity) * 100)
    : 0;

  if (!lobby) return null;

  const statusConfig = getStatusConfig(lobby.status);

  return (
    <Modal isOpen={isOpen} onClose={handleClose} className="join-lobby-modal">
      <div className="modal-header">
        <h2 className="modal-title">Join Lobby</h2>
        <button
          className="modal-close"
          onClick={handleClose}
          disabled={isJoining}
          aria-label="Close modal"
        >
          ×
        </button>
      </div>

      <div className="modal-body">
        {/* Lobby Information */}
        <div className="lobby-info-section">
          <div className="lobby-header">
            <h3 className="lobby-name">{lobby.name}</h3>
            <span className={`lobby-status ${statusConfig.className}`}>
              {statusConfig.label}
            </span>
          </div>

          <div className="lobby-details">
            <div className="lobby-capacity">
              <div className="capacity-info">
                <span className="player-count">
                  {lobby.current_players}/{lobby.capacity} players
                </span>
                <div className="capacity-bar">
                  <div
                    className="capacity-fill"
                    style={{ width: `${Math.min(capacityPercentage, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="lobby-meta">
              <span className="created-by">Created by {lobby.created_by}</span>
              <span className="created-at">
                {new Date(lobby.created_at).toLocaleDateString()}
              </span>
              {lobby.is_private && (
                <span className="privacy-indicator">🔒 Private Lobby</span>
              )}
            </div>
          </div>
        </div>

        {/* Password Section (only for private lobbies) */}
        {lobby.is_private && (
          <form onSubmit={handleSubmit} className="password-section">
            <div className="form-group">
              <Input
                type="password"
                label="Lobby Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter lobby password"
                required
                fullWidth
                disabled={isJoining}
                error={error || undefined}
                helperText="Enter the password to join this private lobby"
              />
              <label className="remember-password">
                <input
                  type="checkbox"
                  checked={rememberPassword}
                  onChange={(e) => setRememberPassword(e.target.checked)}
                  disabled={isJoining}
                />
                Remember password for this session
              </label>
            </div>
          </form>
        )}

        {/* Quick Join Section (only for public lobbies) */}
        {!lobby.is_private && (
          <div className="quick-join-section">
            <div className="quick-join-info">
              <div className="quick-join-icon">⚡</div>
              <div className="quick-join-text">
                <p className="quick-join-title">Quick Join</p>
                <p className="quick-join-description">
                  This is a public lobby. Click below to join immediately!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="error-section">
            <div className="error-message">
              ⚠️ {error}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="modal-actions">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isJoining}
            className="full-width-btn"
          >
            Cancel
          </Button>

          {lobby.is_private ? (
            <Button
              variant="primary"
              onClick={() => onJoin(lobby.lobby_id, password)}
              disabled={isJoining || !password.trim()}
              className="full-width-btn"
            >
              {isJoining ? 'Joining...' : 'Join Private Lobby'}
            </Button>
          ) : (
            <div className="public-lobby-actions">
              <Button
                variant="primary"
                onClick={handleQuickJoin}
                disabled={isJoining}
                className="quick-join-btn"
              >
                {isJoining ? 'Joining...' : '⚡ Quick Join'}
              </Button>
              <Button
                variant="secondary"
                onClick={() => onJoin(lobby.lobby_id, undefined)}
                disabled={isJoining}
                className="normal-join-btn"
              >
                Join Lobby
              </Button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}