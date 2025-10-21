import React from 'react';
import { UserProfile } from '../../entities/user-profile/lib/types';
import { profileUtils } from '../../shared/api/profileService';
import { PlayerStatusIndicator, PlayerStatus } from './PlayerStatusIndicator';
import './ProfilePreview.css';

interface ProfilePreviewProps {
  profile: UserProfile | null;
  displayName: string;
  avatarId?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showStatus?: boolean;
  status?: PlayerStatus;
  isHost?: boolean;
  playerRole?: 'player' | 'spectator' | 'waiting';
}

/**
 * Profile preview component showing how the user appears to others
 */
export function ProfilePreview({
  profile,
  displayName,
  avatarId,
  className = '',
  size = 'md',
  showStatus = false,
  status = profile?.is_online ? 'online' : 'disconnected',
  isHost = false,
  playerRole = 'player'
}: ProfilePreviewProps) {
  const avatarUrl = profileUtils.getAvatarUrl(avatarId);

  // Role-based styling
  const getRoleStyles = () => {
    switch (playerRole) {
      case 'spectator':
        return 'profile-preview--spectator';
      case 'waiting':
        return 'profile-preview--waiting';
      default:
        return 'profile-preview--player';
    }
  };

  return (
    <div className={`profile-preview profile-preview--${size} ${getRoleStyles()} ${className}`}>
      <div className="profile-preview__avatar-container">
        <img
          src={avatarUrl}
          alt={`${displayName}'s avatar`}
          className="profile-preview__avatar"
          onError={(e) => {
            (e.target as HTMLImageElement).src = profileUtils.getAvatarUrl();
          }}
        />
        {isHost && (
          <div className="profile-preview__host-badge" title="Lobby Host">
            👑
          </div>
        )}
        {showStatus && (
          <div className="profile-preview__status">
            <PlayerStatusIndicator status={status} size="xs" />
          </div>
        )}
      </div>

      <div className="profile-preview__info">
        <div className="profile-preview__name">
          {displayName}
          {isHost && <span className="profile-preview__host-label">(Host)</span>}
        </div>
        {size !== 'sm' && (
          <div className="profile-preview__details">
            {playerRole !== 'player' && (
              <span className="profile-preview__role">
                {playerRole === 'spectator' ? '👁️ Spectator' : '⏳ Waiting'}
              </span>
            )}
            {profile && (
              <span className="profile-preview__last-seen">
                {profileUtils.formatLastSeen(profile.last_seen)}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}