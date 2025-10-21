import React from 'react';
import './PlayerStatusIndicator.css';

export type PlayerStatus = 'online' | 'away' | 'disconnected' | 'ready' | 'playing' | 'waiting';

interface PlayerStatusIndicatorProps {
  status: PlayerStatus;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

/**
 * Player status indicator component for showing player states
 */
export function PlayerStatusIndicator({
  status,
  size = 'sm',
  showLabel = false,
  className = ''
}: PlayerStatusIndicatorProps) {
  const getStatusConfig = (status: PlayerStatus) => {
    const configs = {
      online: {
        icon: '🟢',
        label: 'Online',
        className: 'status-online',
        color: '#10b981'
      },
      away: {
        icon: '🟡',
        label: 'Away',
        className: 'status-away',
        color: '#f59e0b'
      },
      disconnected: {
        icon: '⚫',
        label: 'Disconnected',
        className: 'status-disconnected',
        color: '#6b7280'
      },
      ready: {
        icon: '✅',
        label: 'Ready',
        className: 'status-ready',
        color: '#3b82f6'
      },
      playing: {
        icon: '🎮',
        label: 'Playing',
        className: 'status-playing',
        color: '#8b5cf6'
      },
      waiting: {
        icon: '⏳',
        label: 'Waiting',
        className: 'status-waiting',
        color: '#06b6d4'
      }
    };
    return configs[status];
  };

  const config = getStatusConfig(status);

  return (
    <div className={`player-status-indicator player-status-indicator--${size} ${config.className} ${className}`}>
      <span
        className="player-status-indicator__icon"
        style={{ fontSize: size === 'xs' ? '0.5rem' : size === 'sm' ? '0.75rem' : size === 'md' ? '1rem' : '1.25rem' }}
        title={config.label}
      >
        {config.icon}
      </span>
      {showLabel && (
        <span className="player-status-indicator__label">
          {config.label}
        </span>
      )}
    </div>
  );
}