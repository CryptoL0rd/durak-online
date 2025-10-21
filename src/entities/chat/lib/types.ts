// Placeholder for Chat types
import { LobbyId } from '../../lobby/lib/types'; // Corrected import path for LobbyId

// Define EmojiReaction type
export interface EmojiReaction {
  emoji: string;
  userId: string;
  displayName?: string;
  timestamp: string;
}

export interface ChatMessage {
  message_id: string; // Renamed from id for consistency
  lobbyId: LobbyId;
  userId: string;
  displayName?: string; // Added display name
  content: string;
  messageType?: MessageType; // Added message type
  timestamp: string;
  status?: MessageStatus; // Added message status
  replyToId?: string; // Optional: ID of the message being replied to
  reactions?: EmojiReaction[]; // Changed to array of EmojiReaction objects
  metadata?: Record<string, any>; // Optional: for extra data like file attachments
 }
 
 // ChatRoom type - basic structure
 export interface ChatRoom {
  id: string;
  name: string;
  lobbyId: LobbyId;
  createdAt: string;
 }
 
 // ChatParticipant type - basic structure
 export interface ChatParticipant {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  joinedAt: string;
 }
 
 // MessagePagination type - for paginated message history
 export interface MessagePagination {
  messages: ChatMessage[];
  nextCursor?: string; // For cursor-based pagination
  hasMore: boolean;
 }
 
 // ChatHistoryRequest type - for requesting message history
 export interface ChatHistoryRequest {
  lobbyId: LobbyId;
  limit?: number;
  cursor?: string;
 }
 
 // ChatSearchRequest type - for searching messages
 export interface ChatSearchRequest {
  lobbyId: LobbyId;
  query: string;
  limit?: number;
  cursor?: string;
 }
 
 // SendMessagePayload type - for sending a new message
 export interface SendMessagePayload {
  lobbyId: LobbyId;
  content: string;
  messageType?: MessageType;
  replyToId?: string; // Optional: ID of the message being replied to
  metadata?: Record<string, any>; // Optional: for extra data like file attachments
  userId?: string; // Added userId
  displayName?: string; // Added displayName
 }
 
 // EditMessagePayload type - for editing an existing message
 export interface EditMessagePayload {
  message_id: string;
  content: string;
 }
 
 // DeleteMessagePayload type - for deleting a message
 export interface DeleteMessagePayload {
  message_id: string;
  delete_for_everyone?: boolean; // Optional: whether to delete for all participants
 }
 
 // AddReactionPayload type - for adding a reaction to a message
 export interface AddReactionPayload {
  message_id: string;
  emoji: string;
  userId: string; // User adding the reaction
  displayName?: string; // Added display name
 }
 
 // RemoveReactionPayload type - for removing a reaction from a message
 export interface RemoveReactionPayload {
  message_id: string;
  emoji: string;
  userId: string; // User removing the reaction
  displayName?: string; // Added display name
 }
 
 // TypingIndicator type - for sending typing status
 export interface TypingIndicator {
  lobbyId: LobbyId;
  userId: string;
  isTyping: boolean; // true if typing, false if stopped typing
 }
 
 // MessageType enum/union
 export type MessageType = 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
 
 // MessageStatus enum/union
 export type MessageStatus = 'SENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
 
 // ChatValidation type - for input validation
 export interface ChatValidation {
  isValid: boolean;
  errors: string[];
 }
 
 // Placeholder for validation methods
 export const ChatValidation = {
  validateMessage: (content: string): ChatValidation => {
    if (!content || content.trim().length === 0) {
      return { isValid: false, errors: ['Message cannot be empty.'] };
    }
    // Add more validation rules as needed (e.g., length limits)
    return { isValid: true, errors: [] };
  },
  validateFile: (file: File): ChatValidation => {
    const maxSizeInBytes = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSizeInBytes) {
      return { isValid: false, errors: ['File size exceeds 10MB limit.'] };
    }
    // Add more validation rules for file types, etc.
    return { isValid: true, errors: [] };
  },
 };
 
 // Default Chat Configuration
 export const DEFAULT_CHAT_CONFIG = {
  typingIndicatorTimeout: 5000, // 5 seconds
  messageRetryAttempts: 3,
  enableReconnection: true,
 };
 
 // ChatConfig type
 export interface ChatConfig {
  typingIndicatorTimeout: number;
  messageRetryAttempts: number;
  enableReconnection: boolean;
 }
 
 // Export actual emoji categories and popular emojis
 export const EMOJI_CATEGORIES = ['recent', 'smileys', 'people', 'nature', 'food', 'activity', 'travel', 'objects', 'symbols', 'flags'];
 export const POPULAR_EMOJIS = ['😀', '😂', '👍', '❤️', '🤔', '😊', '🚀', '🥳', '🔥', '💯'];
 
 // Add mock utility functions for chatUtils
 export const chatUtils = {
  parseEmojiCodes: (code: string): string => {
    // Simple mapping for common emoji codes
    const emojiMap: Record<string, string> = {
      ':)': '😊',
      ':(': '😞',
      ':D': '😃',
      ':P': '😋',
      ';)': '😉',
      ':o': '😮',
      ':*': '😘',
      '<3': '❤️',
    };
    return emojiMap[code] || code; // Return the emoji if found, otherwise return the original code
  },
  formatMessageTime: (timestamp: string): string => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      console.error('Error formatting message time:', e);
      return 'Invalid Date';
    }
  },
 };