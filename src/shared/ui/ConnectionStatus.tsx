import React from 'react';

interface ConnectionStatusProps {
  status: 'connected' | 'disconnected' | 'connecting' | 'error';
  message?: string;
  className?: string;
}

export function ConnectionStatus({
  status,
  message,
  className = ''
}: ConnectionStatusProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          className: 'connection-status--connected',
          icon: '🟢',
          defaultMessage: 'Connected'
        };
      case 'disconnected':
        return {
          className: 'connection-status--disconnected',
          icon: '🔴',
          defaultMessage: 'Disconnected'
        };
      case 'connecting':
        return {
          className: 'connection-status--connecting',
          icon: '🟡',
          defaultMessage: 'Connecting...'
        };
      case 'error':
        return {
          className: 'connection-status--disconnected',
          icon: '❌',
          defaultMessage: 'Connection Error'
        };
      default:
        return {
          className: 'connection-status--disconnected',
          icon: '❓',
          defaultMessage: 'Unknown'
        };
    }
  };

  const config = getStatusConfig();
  const displayMessage = message || config.defaultMessage;

  return (
    <div className={`connection-status ${config.className} ${className}`}>
      <div className="connection-status__dot" aria-hidden="true">
        {config.icon}
      </div>
      <span>{displayMessage}</span>
    </div>
  );
}