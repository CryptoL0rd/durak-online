/**
 * Chat Message Component
 * Displays individual chat messages with emoji support, reactions, and status indicators
 */

import React, { useState, useRef, useEffect } from 'react';
// Corrected imports for ChatMessageType and other types
import { ChatMessage as ChatMessageType, EmojiReaction, MessageStatus, MessageType } from '../../entities/chat/lib/types';
import { chatUtils } from '../../entities/chat/lib/types';
import './ChatMessage.css';

interface ChatMessageProps {
  message: ChatMessageType;
  isOwn: boolean;
  showAvatar?: boolean;
  showReactions?: boolean;
  onReaction?: (messageId: string, emoji: string) => void;
  onReply?: (message: ChatMessageType) => void;
  onEdit?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
  className?: string;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  isOwn,
  showAvatar = true,
  showReactions = true,
  onReaction,
  onReply,
  onEdit,
  onDelete,
  className = '',
}) => {
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [showMessageActions, setShowMessageActions] = useState(false);
  const messageRef = useRef<HTMLDivElement>(null);

  // Handle emoji reaction
  const handleReaction = (emoji: string) => {
    onReaction?.(message.message_id, emoji);
    setShowReactionPicker(false);
  };

  // Format message content with emoji support
  const formatMessageContent = (content: string): React.ReactNode => {
    // Parse emojis and emoji codes
    const processedContent = chatUtils.parseEmojiCodes(content);

    // Split by emojis and render them separately for better styling
    const parts = processedContent.split(/([\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}])/gu);

    return parts.map((part, index) => {
      const emojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu;
      if (emojiRegex.test(part)) {
        return (
          <span key={index} className="chat-message-emoji">
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  // Get message status icon
  const getStatusIcon = (status: MessageStatus | undefined): string => { // Handle optional status
    switch (status) {
      case 'SENDING':
        return '⏳';
      case 'SENT':
        return '✓';
      case 'DELIVERED':
        return '✓✓';
      case 'READ':
        return '✓✓';
      case 'FAILED':
        return '❌';
      default:
        return '';
    }
  };

  // Get message status class
  const getStatusClass = (status: MessageStatus | undefined): string => { // Handle optional status
    switch (status) {
      case 'SENDING':
        return 'status-sending';
      case 'FAILED':
        return 'status-failed';
      default:
        return 'status-sent';
    }
  };

  // Handle message click for mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (messageRef.current && !messageRef.current.contains(event.target as Node)) {
        setShowMessageActions(false);
        setShowReactionPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Popular emojis for quick reactions
  const quickEmojis = ['👍', '❤️', '😂', '😮', '😢', '😡'];

  return (
    <div
      ref={messageRef}
      className={`chat-message ${isOwn ? 'chat-message-own' : 'chat-message-other'} ${className}`}
      onMouseEnter={() => setShowMessageActions(true)}
      onMouseLeave={() => setShowMessageActions(false)}
    >
      {/* Avatar */}
      {showAvatar && !isOwn && message.displayName && ( // Check if display name exists for avatar fallback
        <div className="chat-message-avatar">
          {/* Removed avatar_id usage, using display name for placeholder */}
          <div className="avatar-placeholder">
            {message.displayName.charAt(0).toUpperCase()}
          </div>
        </div>
      )}

      {/* Message content */}
      <div className="chat-message-content">
        {/* Author name (only for other users) */}
        {!isOwn && message.displayName && ( // Only show if display name exists
          <div className="chat-message-author">
            {message.displayName}
          </div>
        )}

        {/* Reply indicator */}
        {message.replyToId && ( // Use correct property name
          <div className="chat-message-reply">
            Replying to a message
          </div>
        )}

        {/* Message text */}
        <div className="chat-message-text">
          {formatMessageContent(message.content)}
        </div>

        {/* Message metadata (images, files, etc.) */}
        {message.metadata && (
          <div className="chat-message-metadata">
            {message.metadata.image_url && (
              <img
                src={message.metadata.image_url}
                alt="Shared image"
                className="chat-message-image"
                style={{
                  maxWidth: message.metadata.image_width ? `${message.metadata.image_width}px` : '200px',
                  maxHeight: message.metadata.image_height ? `${message.metadata.image_height}px` : '200px',
                }}
              />
            )}
            {message.metadata.file_name && (
              <div className="chat-message-file">
                📎 {message.metadata.file_name}
                {message.metadata.file_size && (
                  <span className="file-size">
                    ({Math.round(message.metadata.file_size / 1024)}KB)
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Message reactions */}
        {showReactions && ( // Check if reactions are enabled
          <div className="chat-message-reactions">
            {(message.reactions ?? []).map((reaction, index) => { // Safely map reactions
              // Safely filter reactions
              const reactionsForEmoji = (message.reactions ?? []).filter(r => r.emoji === reaction.emoji);
              return (
                <button
                  key={`${reaction.emoji}-${reaction.userId}-${index}`} // Use userId from reaction
                  className="reaction-button"
                  title={`${reaction.displayName}: ${reaction.emoji}`} // Use correct displayName
                  onClick={() => handleReaction(reaction.emoji)} // Pass the specific emoji
                >
                  {reaction.emoji} {reactionsForEmoji.length}
                </button>
              );
            })}
          </div>
        )}

        {/* Timestamp and status */}
        <div className={`chat-message-footer ${isOwn ? 'footer-own' : 'footer-other'}`}>
          <span className="chat-message-time">
            {chatUtils.formatMessageTime(message.timestamp)}
          </span>
          {isOwn && (
            <span className={`chat-message-status ${getStatusClass(message.status)}`}>
              {getStatusIcon(message.status)}
            </span>
          )}
          {/* Removed edited_at as it's not in the ChatMessage interface */}
        </div>
      </div>

      {/* Message actions */}
      {showMessageActions && (
        <div className="chat-message-actions">
          {/* Reaction button */}
          <button
            className="action-button reaction-trigger"
            onClick={() => setShowReactionPicker(!showReactionPicker)}
            title="Add reaction"
          >
            😊
          </button>

          {/* Reply button */}
          {onReply && (
            <button
              className="action-button"
              onClick={() => onReply(message)}
              title="Reply"
            >
              ↩️
            </button>
          )}

          {/* Edit button (only for own messages) */}
          {isOwn && onEdit && message.status !== 'SENDING' && (
            <button
              className="action-button"
              onClick={() => onEdit(message.message_id)}
              title="Edit message"
            >
              ✏️
            </button>
          )}

          {/* Delete button (only for own messages) */}
          {isOwn && onDelete && message.status !== 'SENDING' && (
            <button
              className="action-button delete-button"
              onClick={() => onDelete(message.message_id)}
              title="Delete message"
            >
              🗑️
            </button>
          )}
        </div>
      )}

      {/* Quick reaction picker */}
      {showReactionPicker && (
        <div className="reaction-picker">
          {quickEmojis.map((emoji) => (
            <button
              key={emoji}
              className="reaction-option"
              onClick={() => handleReaction(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatMessage;