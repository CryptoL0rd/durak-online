/**
 * Chat Input Component with Emoji Picker
 * Allows users to type messages, select emojis, and send chat messages
 */

import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { MessageType, POPULAR_EMOJIS } from '../../entities/chat/lib/types';
import './ChatInput.css';

interface ChatInputProps {
  onSendMessage: (content: string, messageType?: MessageType) => void;
  onTyping?: () => void;
  onStopTyping?: () => void;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  lobbyId: string;
  className?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onTyping,
  onStopTyping,
  placeholder = 'Type a message...',
  disabled = false,
  maxLength = 1000,
  lobbyId,
  className = '',
}) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedEmojiCategory, setSelectedEmojiCategory] = useState<string>('recent');
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  // Emoji data organized by category
  const emojiCategories: Record<string, { name: string; emojis: string[] }> = {
    recent: {
      name: 'Recent',
      emojis: POPULAR_EMOJIS.slice(0, 24)
    },
    smileys: {
      name: 'Smileys & Emotion',
      emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈', '👿', '👹', '👺', '🤡', '💩', '👻', '💀', '☠️', '👽', '👾', '🤖', '🎭', '🧐', '🧑', '👤', '👥', '🫂', '👶', '🧒', '👦', '👧', '🧑', '👱', '👨', '🧔', '👩', '🧓', '👴', '👵', '🙍', '🙎', '🙅', '🙆', '💁', '🙋', '🧏', '🙇', '🤦', '🤷', '👮', '🕵️', '💂', '🥷', '👷', '🤴', '👸', '👳', '👲', '🧕', '🤵', '🤰', '🤱', '👼', '🎅', '🤶', '🦸', '🦹', '🧙', '🧚', '🧛', '🧜', '🧝', '🧞', '🧟', '💆', '💇', '🚶', '🧍', '🧎', '👨', '🧑', '👩', '🧓', '👴', '👵', '🙍', '🙎', '🙅', '🙆', '💁', '🙋', '🧏', '🙇', '🤦', '🤷', '👮', '🕵️', '💂', '🥷', '👷', '🤴', '👸', '👳', '👲', '🧕', '🤵', '🤰', '🤱', '👼', '🎅', '🤶', '🦸', '🦹', '🧙', '🧚', '🧛', '🧜', '🧝', '🧞', '🧟', '💆', '💇', '🚶', '🧍', '🧎']
    },
    people: {
      name: 'People & Body',
      emojis: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '👊', '✊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴', '👀', '👁️', '👅', '👄', '💋', '🩸']
    },
    nature: {
      name: 'Animals & Nature',
      emojis: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐽', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🐔', '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🦗', '🕷️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅', '🐆', '🦓', '🦍', '🦧', '🐘', '🦛', '🦏', '🐪', '🐫', '🦒', '🦘', '🐃', '🐂', '🐄', '🐎', '🐖', '🐏', '🐑', '🦙', '🐐', '🦌', '🐕', '🐩', '🦮', '🐕', '🦥', '🦦', '🦨', '🦘', '🦡', '🐾', '🐉', '🐲']
    },
    food: {
      name: 'Food & Drink',
      emojis: ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', '🥐', '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕', '🫓', '🥙', '🌮', '🌯', '🫔', '🥗', '🥘', '🫕', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯', '🥛', '🍼', '☕', '🫖', '🍵', '🧃', '🥤', '🧋', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🧉', '🍾', '🧊']
    },
    activity: {
      name: 'Activities',
      emojis: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🪂', '🏋️', '🤼', '🤸', '⛹️', '🤺', '🤾', '🏌️', '🧘', '🏃', '🚶', '🧎', '🧍', '🤺', '🏇', '⛹️', '🏌️', '🏄', '🚣', '🏊', '⛹️', '🏋️', '🚴', '🚵', '🧘', '🏃', '🏃', '🎪', '🤹', '🎭', '🩰', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🪘', '🎷', '🎺', '🪗', '🎸', '🪕', '🎻', '🎲', '♠️', '♥️', '♦️', '♣️', '🃏', '🀄', '🎴', '🎭', '🖼️', '🎨', '🧩', '🧸', '🪢', '🪁', '🛷', '🎿', '⛷️', '🏂', '🪂', '🏋️', '🤼', '🤸', '⛹️', '🤺', '🤾', '🏌️', '🧘', '🏃', '🚶']
    }
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= maxLength) {
      setMessage(value);

      // Handle typing indicators
      if (value && !isTyping) {
        setIsTyping(true);
        onTyping?.();
      }

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set new timeout to stop typing
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        onStopTyping?.();
      }, 1000);
    }
  };

  // Handle emoji selection
  const handleEmojiSelect = (emoji: string) => {
    const newMessage = message + emoji;
    if (newMessage.length <= maxLength) {
      setMessage(newMessage);
      setShowEmojiPicker(false);

      // Focus back to textarea
      textareaRef.current?.focus();

      // Trigger typing if not already
      if (!isTyping) {
        setIsTyping(true);
        onTyping?.();
      }
    }
  };

  // Handle emoji code insertion (like :) for 😊)
  const handleEmojiCode = (code: string) => {
    // Directly map common codes to emojis if they exist in our categories
    let emojiToInsert = code;
    // This is a simplified mapping for common codes; a more robust solution would involve a dedicated emoji map
    if (code === ':)' ) emojiToInsert = '😊';
    if (code === ':(' ) emojiToInsert = '😞';
    if (code === ':D' ) emojiToInsert = '😃';
    if (code === ':P' ) emojiToInsert = '😋';
    if (code === ';)' ) emojiToInsert = '😉';
    if (code === ':o' ) emojiToInsert = '😮';
    if (code === ':*' ) emojiToInsert = '😘';
    if (code === '<3' ) emojiToInsert = '❤️';

    const newMessage = message + emojiToInsert;
    if (newMessage.length <= maxLength) {
      setMessage(newMessage);
    }
  };

  // Handle key press
  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Handle send message
  const handleSendMessage = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');

      // Stop typing indicator
      if (isTyping) {
        setIsTyping(false);
        onStopTyping?.();
      }

      // Clear timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const currentEmojis = emojiCategories[selectedEmojiCategory]?.emojis || [];

  return (
    <div className={`chat-input ${className}`}>
      {/* Emoji picker toggle */}
      <button
        type="button"
        className="chat-input-emoji-toggle"
        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
        disabled={disabled}
        title="Emoji picker"
      >
        😊
      </button>

      {/* Message input */}
      <div className="chat-input-container">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          disabled={disabled}
          className="chat-input-textarea"
          rows={1}
          maxLength={maxLength}
        />

        {/* Character count */}
        <div className="chat-input-counter">
          {message.length}/{maxLength}
        </div>
      </div>

      {/* Send button */}
      <button
        type="button"
        className={`chat-input-send ${message.trim() ? 'active' : ''}`}
        onClick={handleSendMessage}
        disabled={disabled || !message.trim()}
        title="Send message"
      >
        🚀
      </button>

      {/* Emoji picker */}
      {showEmojiPicker && (
        <div className="chat-emoji-picker">
          {/* Category tabs */}
          <div className="emoji-categories">
            {Object.keys(emojiCategories).map((category: string) => (
              <button
                key={category}
                className={`emoji-category-tab ${selectedEmojiCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedEmojiCategory(category)}
                title={emojiCategories[category]?.name}
              >
                {category === 'recent' && '🕒'}
                {category === 'smileys' && '😀'}
                {category === 'people' && '👋'}
                {category === 'nature' && '🐶'}
                {category === 'food' && '🍎'}
                {category === 'activity' && '⚽'}
                {category === 'travel' && '✈️'}
                {category === 'objects' && '💡'}
                {category === 'symbols' && '❤️'}
                {category === 'flags' && '🏁'}
              </button>
            ))}
          </div>

          {/* Emoji grid */}
          <div className="emoji-grid">
            {currentEmojis.map((emoji, index) => (
              <button
                key={`${emoji}-${index}`}
                className="emoji-item"
                onClick={() => handleEmojiSelect(emoji)}
                title={emoji}
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Emoji codes helper */}
          <div className="emoji-codes-help">
            <div className="emoji-codes-title">Quick emojis:</div>
            <div className="emoji-codes">
              {[':)', ':(', ':D', ':P', ';)', ':o', ':*', '<3'].map((code) => (
                <button
                  key={code}
                  className="emoji-code"
                  onClick={() => handleEmojiCode(code)}
                  title={`Type ${code}`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInput;