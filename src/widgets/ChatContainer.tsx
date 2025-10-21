import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../shared/ui/ChatMessage';
import { ChatInput } from '../shared/ui/ChatInput';
import { Button } from '../shared/ui/Button';
import { chatApi } from '../shared/api/chatService';
import { webSocketService, WebSocketMessage, WebSocketEventHandlers } from '../shared/api/websocket';
import {
  ChatMessage as ChatMessageType,
  MessagePagination,
  ChatParticipant,
  TypingIndicator,
  MessageType,
  EditMessagePayload // Changed from ChatMessagePayload to EditMessagePayload
} from '../entities/chat/lib/types';
import './ChatContainer.css';

/**
 * Chat container component for lobby integration
 * Handles real-time messaging, message history, and typing indicators
 */
interface ChatContainerProps {
  lobbyId: string;
  currentUserId: string;
  currentUserName: string;
  className?: string;
}

export function ChatContainer({
  lobbyId,
  currentUserId,
  currentUserName,
  className = ''
}: ChatContainerProps) {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [participants, setParticipants] = useState<ChatParticipant[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastReadTimestamp, setLastReadTimestamp] = useState<number>(Date.now());

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // --- WebSocket Event Handlers ---
  const handleChatMessage = (roomId: string, message: ChatMessageType) => { // Using ChatMessageType as payload type
    if (roomId === lobbyId) {
      setMessages(prev => [...prev, message]);

      // Track unread messages if chat is collapsed or not visible
      if (isCollapsed || !document.hasFocus()) {
        setUnreadCount(prev => prev + 1);
      }

      // Play sound notification if enabled
      if (soundEnabled && !document.hasFocus()) {
        // You could add a notification sound here
        console.log('New message notification');
      }
    }
  };

  const handlePlayerJoined = (roomId: string, player: any) => { // Assuming 'player' is the payload for this event
    if (roomId === lobbyId) {
      loadParticipants(); // Reload participants list
    }
  };

  const handlePlayerLeft = (roomId: string, playerId: string) => { // Assuming 'playerId' is passed
    if (roomId === lobbyId) {
      loadParticipants(); // Reload participants list
    }
  };

  const handleTypingStart = (roomId: string, data: any) => { // Assuming 'data' is the payload
    if (roomId === lobbyId && data.userId !== currentUserId) {
      setTypingUsers(prev => new Set(prev).add(data.userId));
    }
  };

  const handleTypingStop = (roomId: string, data: any) => { // Assuming 'data' is the payload
    if (roomId === lobbyId) {
      setTypingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(data.userId);
        return newSet;
      });
    }
  };

  // Load initial message history and participants
  useEffect(() => {
    loadMessageHistory();
    loadParticipants();

    // Connection is handled in useEffect below, so this might be redundant if only used for initial connection.
    // webSocketService.connect(lobbyId, currentUserId, handlers); // Moved to useEffect

    return () => {
      // Cleanup on unmount
      webSocketService.disconnect(); // Use disconnect method
    };
  }, [lobbyId, currentUserId]); // Depend on lobbyId and currentUserId

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Set up WebSocket event listeners
  useEffect(() => {
    const handlers: WebSocketEventHandlers = {
      onOpen: (userId: string, lobbyId: string) => { // Explicit types added
        setIsConnected(true);
        setError(null);
      },
      onClose: (event: CloseEvent) => { // Explicit types added
        setIsConnected(false);
      },
      onError: (error: Event) => { // Explicit types added
        setError('WebSocket connection error');
        console.error('WebSocket error:', error);
      },
      onMessage: (message: WebSocketMessage) => { // Explicit types added
        // Handle different message types based on the 'type' property
        switch (message.type) {
          case 'chatMessage':
            // Assuming chatMessage payload includes lobbyId and is ChatMessagePayload
            if (message.payload.lobbyId === lobbyId) {
              handleChatMessage(message.payload.lobbyId, message.payload);
            }
            break;
          case 'typingIndicator':
            // Assuming typingIndicator payload includes lobbyId and userId
            if (message.payload.lobbyId === lobbyId && message.payload.userId !== currentUserId) {
              handleTypingStart(message.payload.lobbyId, message.payload);
            }
            break;
          case 'lobbyUpdate': // Corrected type for lobby updates
            // Assuming payload for lobbyUpdate contains lobbyId and participant info
            if (message.payload.lobbyId === lobbyId) {
              console.log("Received lobby update:", message.payload);
              // Potentially update participants list or other lobby-specific state
            }
            break;
          case 'userUpdate': // Corrected type for user updates
            // Handle user update payload if relevant to chat display (e.g., display name change)
            console.log("Received user update:", message.payload);
            break;
          case 'gameUpdate': // Corrected type for game updates
            // Handle game update payload
            console.log("Received game update:", message.payload);
            break;
          case 'lobbyState': // Corrected type for lobby state updates
            // Handle lobby state update
            console.log("Received lobby state update:", message.payload);
            break;
          case 'emojiReaction': // Corrected type for emoji reactions
            // Handle emoji reaction payload
            console.log("Received emoji reaction:", message.payload);
            break;
          default:
            console.warn('Received unknown WebSocket message type:', message.type);
        }
      }
    };
    webSocketService.connect(lobbyId, currentUserId, handlers);

    return () => {
      // Ensure disconnection happens on cleanup if connect was successful
      if (webSocketService) { // Check if webSocketService is available
        webSocketService.disconnect();
      }
    };
  }, [lobbyId, currentUserId, handleChatMessage, handlePlayerJoined, handlePlayerLeft, handleTypingStart, handleTypingStop]);

  const connectWebSocket = async () => {
    // This function might be redundant now as connection is handled in useEffect, but kept for potential future use or error retry
    // If it's truly redundant, it can be removed.
    // For now, we ensure connection logic is primarily in useEffect for proper hook usage.
    console.log("WebSocket connection logic handled in useEffect.");
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTypingIndicator = () => {
    const typingUsersArray = Array.from(typingUsers);
    if (typingUsersArray.length === 0) return '';

    const participantNames = typingUsersArray
      .map(userId => participants.find(p => p.userId === userId)?.displayName || 'Someone') // Use userId and displayName
      .filter(name => name !== currentUserName);

    if (participantNames.length === 0) return '';
    if (participantNames.length === 1) return `${participantNames[0]} is typing...`;
    if (participantNames.length === 2) return `${participantNames[0]} and ${participantNames[1]} are typing...`;

    return `${participantNames[0]}, ${participantNames[1]} and ${participantNames.length - 2} others are typing...`;
  };

  // Handle chat panel toggle
  const handleToggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
    if (!isCollapsed) {
      // When collapsing, mark all messages as read
      setUnreadCount(0);
      setLastReadTimestamp(Date.now());
    }
  };

  // Handle sound toggle
  const handleSoundToggle = () => {
    setSoundEnabled(!soundEnabled);
  };

  const loadMessageHistory = async () => {
    try {
      const response = await chatApi.getHistory({
        lobbyId: lobbyId,
        limit: 50
      });

      if (response.success && response.data) {
        setMessages(response.data.messages);
      } else {
        setError(response.error || 'Failed to load message history');
      }
    } catch (err) {
      setError('Failed to load message history');
      console.error('Message history load error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadParticipants = async () => {
    try {
      const response = await chatApi.getParticipants(lobbyId);
      if (response.success && response.data) {
        setParticipants(response.data);
      }
    } catch (err) {
      console.error('Participants load error:', err);
    }
  };

  const handleSendMessage = async (content: string, messageType: MessageType = 'TEXT') => {
    if (!content.trim() || !isConnected) return;

    try {
      await chatApi.sendMessage({
        lobbyId: lobbyId,
        senderId: currentUserId, // Added currentUserId
        displayName: currentUserName, // Added currentUserName
        content: content.trim(),
        messageType: messageType
      });
    } catch (err) {
      setError('Failed to send message');
      console.error('Send message error:', err);
    }
  };

  return (
    <div className={`chat-container ${isCollapsed ? 'chat-container--collapsed' : ''} ${className}`} ref={chatContainerRef}>
      {/* Chat Header */}
      <div className="chat-container__header">
        <div className="chat-container__header-left">
          <h3>Lobby Chat</h3>
          {!isCollapsed && unreadCount > 0 && (
            <span className="chat-unread-badge">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </div>
        <div className="chat-container__header-actions">
          <button
            className={`chat-control-btn ${soundEnabled ? 'active' : ''}`}
            onClick={handleSoundToggle}
            title={soundEnabled ? 'Disable sound notifications' : 'Enable sound notifications'}
          >
            {soundEnabled ? '🔊' : '🔇'}
          </button>
          <button
            className={`chat-control-btn ${isCollapsed ? 'collapsed' : ''}`}
            onClick={handleToggleCollapse}
            title={isCollapsed ? 'Expand chat' : 'Collapse chat'}
          >
            {isCollapsed ? '⬅️' : '➡️'}
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="chat-container__messages">
        {isLoading ? (
          <div className="chat-container__loading">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="chat-container__empty">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message.message_id}
              message={message}
              isOwn={message.userId === currentUserId} // Use userId
              showAvatar={true}
            />
          ))
        )}

        {/* Typing Indicator */}
        {formatTypingIndicator() && (
          <div className="chat-container__typing">
            {formatTypingIndicator()}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Error Display */}
      {error && (
        <div className="chat-container__error">
          <span>{error}</span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setError(null);
              // Re-attempt connection if needed, or rely on useEffect for initial connection
              // For now, assume useEffect handles initial connection and error state should prompt retry.
            }}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Message Input */}
      <div className="chat-container__input-area">
        <ChatInput
          onSendMessage={handleSendMessage}
          onTyping={() => handleTypingStart(lobbyId, { userId: currentUserId })} // Pass necessary arguments
          onStopTyping={() => handleTypingStop(lobbyId, { userId: currentUserId })} // Pass necessary arguments
          disabled={!isConnected}
          lobbyId={lobbyId}
          placeholder={
            isConnected
              ? "Type a message..."
              : "Connecting to chat..."
          }
          maxLength={1000}
        />
      </div>
    </div>
  );
}