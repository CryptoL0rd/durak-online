/**
 * Message service for handling chat messages
 */

import { v4 as uuidv4 } from 'uuid';
import { messageStorage } from './storage.js';
import type {
  ChatMessage,
  SendMessagePayload,
  MessageTypeValue,
} from '../types/index.js';
import { MessageType, MessageStatus } from '../types/index.js';

export class MessageService {
  /**
   * Send a message to a lobby
   */
  static async sendMessage(
    payload: SendMessagePayload,
    userId: string,
    displayName: string,
    avatarId?: string
  ): Promise<ChatMessage> {
    const messageId = uuidv4();
    const now = new Date().toISOString();

    // Validate message content
    if (!payload.content || payload.content.trim().length === 0) {
      throw new Error('MESSAGE_EMPTY');
    }

    if (payload.content.length > 1000) {
      throw new Error('MESSAGE_TOO_LONG');
    }

    const message: ChatMessage = {
      message_id: messageId,
      lobby_id: payload.lobby_id,
      user_id: userId,
      display_name: displayName,
      avatar_id: avatarId,
      content: payload.content.trim(),
      message_type: payload.message_type || MessageType.TEXT,
      timestamp: now,
      status: MessageStatus.SENT,
      reactions: [],
      reply_to_id: payload.reply_to_id,
      metadata: payload.metadata,
    };

    return await messageStorage.create(message);
  }

  /**
   * Get messages for a lobby
   */
  static async getMessages(
    lobbyId: string,
    options?: {
      limit?: number;
      before?: string;
      after?: string;
      messageType?: MessageTypeValue;
    }
  ): Promise<ChatMessage[]> {
    let messages = await messageStorage.findMany({ lobby_id: lobbyId });

    // Filter by message type
    if (options?.messageType) {
      messages = messages.filter(msg => msg.message_type === options.messageType);
    }

    // Filter by timestamp
    if (options?.before) {
      messages = messages.filter(msg => msg.timestamp < options.before!);
    }

    if (options?.after) {
      messages = messages.filter(msg => msg.timestamp > options.after!);
    }

    // Sort by timestamp (oldest first)
    messages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    // Apply limit
    if (options?.limit) {
      messages = messages.slice(-options.limit);
    }

    return messages;
  }

  /**
   * Get a specific message
   */
  static async getMessage(messageId: string): Promise<ChatMessage | null> {
    return await messageStorage.findById(messageId);
  }

  /**
   * Edit a message
   */
  static async editMessage(
    messageId: string,
    userId: string,
    newContent: string,
    metadata?: Record<string, any>
  ): Promise<ChatMessage> {
    const message = await messageStorage.findById(messageId);
    if (!message) {
      throw new Error('MESSAGE_NOT_FOUND');
    }

    // Check if user owns the message
    if (message.user_id !== userId) {
      throw new Error('UNAUTHORIZED');
    }

    // Validate new content
    if (!newContent || newContent.trim().length === 0) {
      throw new Error('MESSAGE_EMPTY');
    }

    if (newContent.length > 1000) {
      throw new Error('MESSAGE_TOO_LONG');
    }

    const updatedMessage = await messageStorage.update(messageId, {
      content: newContent.trim(),
      edited_at: new Date().toISOString(),
      metadata: metadata || message.metadata,
    });

    if (!updatedMessage) {
      throw new Error('MESSAGE_NOT_FOUND');
    }

    return updatedMessage;
  }

  /**
   * Delete a message
   */
  static async deleteMessage(messageId: string, userId: string): Promise<boolean> {
    const message = await messageStorage.findById(messageId);
    if (!message) {
      throw new Error('MESSAGE_NOT_FOUND');
    }

    // Check if user owns the message
    if (message.user_id !== userId) {
      throw new Error('UNAUTHORIZED');
    }

    return await messageStorage.delete(messageId);
  }

  /**
   * Add a reaction to a message
   */
  static async addReaction(
    messageId: string,
    userId: string,
    displayName: string,
    emoji: string
  ): Promise<ChatMessage> {
    const message = await messageStorage.findById(messageId);
    if (!message) {
      throw new Error('MESSAGE_NOT_FOUND');
    }

    // Check if user already reacted with this emoji
    const existingReaction = message.reactions.find(
      (reaction: any) => reaction.user_id === userId && reaction.emoji === emoji
    );

    if (existingReaction) {
      throw new Error('REACTION_EXISTS');
    }

    // Add new reaction
    const newReaction = {
      emoji,
      user_id: userId,
      display_name: displayName,
      timestamp: new Date().toISOString(),
    };

    const updatedReactions = [...message.reactions, newReaction];

    const updatedMessage = await messageStorage.update(messageId, {
      reactions: updatedReactions,
    });

    if (!updatedMessage) {
      throw new Error('MESSAGE_NOT_FOUND');
    }

    return updatedMessage;
  }

  /**
   * Remove a reaction from a message
   */
  static async removeReaction(
    messageId: string,
    userId: string,
    emoji: string
  ): Promise<ChatMessage> {
    const message = await messageStorage.findById(messageId);
    if (!message) {
      throw new Error('MESSAGE_NOT_FOUND');
    }

    // Find and remove the reaction
    const updatedReactions = message.reactions.filter(
      (reaction: any) => !(reaction.user_id === userId && reaction.emoji === emoji)
    );

    const updatedMessage = await messageStorage.update(messageId, {
      reactions: updatedReactions,
    });

    if (!updatedMessage) {
      throw new Error('MESSAGE_NOT_FOUND');
    }

    return updatedMessage;
  }

  /**
   * Search messages in a lobby
   */
  static async searchMessages(
    lobbyId: string,
    query: string,
    options?: {
      limit?: number;
      messageType?: MessageTypeValue;
    }
  ): Promise<ChatMessage[]> {
    let messages = await messageStorage.findMany({ lobby_id: lobbyId });

    // Filter by message type
    if (options?.messageType) {
      messages = messages.filter(msg => msg.message_type === options.messageType);
    }

    // Filter by content search
    const searchQuery = query.toLowerCase();
    messages = messages.filter(message =>
      message.content.toLowerCase().includes(searchQuery)
    );

    // Sort by timestamp (newest first)
    messages.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Apply limit
    if (options?.limit) {
      messages = messages.slice(0, options.limit);
    }

    return messages;
  }

  /**
   * Get message count for a lobby
   */
  static async getMessageCount(lobbyId: string): Promise<number> {
    return await messageStorage.count({ lobby_id: lobbyId });
  }

  /**
   * Mark messages as delivered
   */
  static async markMessagesAsDelivered(messageIds: string[], userId: string): Promise<void> {
    for (const messageId of messageIds) {
      const message = await messageStorage.findById(messageId);
      if (message && message.user_id !== userId) {
        await messageStorage.update(messageId, {
          status: MessageStatus.DELIVERED,
        });
      }
    }
  }

  /**
   * Mark messages as read
   */
  static async markMessagesAsRead(messageIds: string[], userId: string): Promise<void> {
    for (const messageId of messageIds) {
      const message = await messageStorage.findById(messageId);
      if (message && message.user_id !== userId) {
        await messageStorage.update(messageId, {
          status: MessageStatus.READ,
        });
      }
    }
  }
}