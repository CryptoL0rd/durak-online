import { webSocketService, WebSocketEventHandlers } from './websocket';
import { ChatMessage, TypingIndicator, EmojiReaction } from '../../entities/chat/lib/types';
import { LobbyId } from '../../entities/lobby/lib/types';
import { UserProfile } from '../../entities/user-profile/lib/types';

export const sendMessage = (message: ChatMessage) => {
  webSocketService.send('sendMessage', message);
};

export const sendTypingIndicator = (lobbyId: LobbyId, typing: boolean) => {
  webSocketService.send('typing', { lobbyId, userId: 'currentUserId', typing }); // Assuming currentUserId is available globally or passed in
};

export const sendEmojiReaction = (lobbyId: LobbyId, emoji: string) => {
  webSocketService.send('sendEmojiReaction', { lobbyId, userId: 'currentUserId', emoji }); // Assuming currentUserId is available globally or passed in
};

// Function to set up chat-related event handlers
export const setupChatHandlers = (handlers: Pick<WebSocketEventHandlers, 'onChatMessage' | 'onUserTyping' | 'onEmojiReaction'>) => {
  if (handlers.onChatMessage) {
    webSocketService.on('onChatMessage', handlers.onChatMessage);
  }
  if (handlers.onUserTyping) {
    webSocketService.on('onUserTyping', handlers.onUserTyping);
  }
  if (handlers.onEmojiReaction) {
    webSocketService.on('onEmojiReaction', handlers.onEmojiReaction);
  }
};

// Example of how to handle direct messages if needed
export const sendDirectMessage = (recipientId: string, messageContent: string) => {
  // Assuming a 'directMessage' event and a way to get recipient info
  webSocketService.send('sendDirectMessage', { toUserId: recipientId, message: messageContent });
};

// Function to simulate receiving a direct message for testing
export const simulateDirectMessage = (fromUser: UserProfile, message: string) => {
  webSocketService.handlers.onDirectMessage?.({ fromUser, message });
};