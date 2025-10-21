import React from 'react';

interface MessageProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  children: React.ReactNode;
  onClose?: () => void;
  className?: string;
}

export function Message({
  type,
  title,
  children,
  onClose,
  className = ''
}: MessageProps) {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return '📢';
    }
  };

  return (
    <div className={`message message--${type} ${className}`}>
      <div className="message__icon" aria-hidden="true">
        {getIcon()}
      </div>
      <div className="message__content">
        {title && <div className="message__title">{title}</div>}
        <div className="message__text">{children}</div>
      </div>
      {onClose && (
        <button
          className="message__close"
          onClick={onClose}
          aria-label="Close message"
        >
          ×
        </button>
      )}
    </div>
  );
}