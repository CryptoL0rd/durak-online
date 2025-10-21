/**
 * User service for managing user profiles and sessions
 */

import { v4 as uuidv4 } from 'uuid';
import { userStorage, sessionStorage } from './storage.js';
import type {
  UserProfile,
  UpdateUserProfilePayload,
  UserPreferences,
  UserSession,
} from '../types/index.js';

// Define CreateUserProfilePayload since it wasn't in the copied types
interface CreateUserProfilePayload {
  display_name: string;
  avatar_id?: string;
  email?: string;
  preferences?: Partial<UserPreferences>;
}

export class UserService {
  /**
   * Create a new user profile
   */
 static async createUser(payload: CreateUserProfilePayload, userId?: string): Promise<UserProfile> {
   const finalUserId = userId || uuidv4();
   const now = new Date().toISOString();

    const userProfile: UserProfile = {
      user_id: finalUserId,
      display_name: payload.display_name,
      avatar_id: payload.avatar_id,
      email: payload.email,
      created_at: now,
      last_seen: now,
      is_online: true,
      preferences: {
        theme: 'light',
        sound_enabled: true,
        music_enabled: true,
        notification_enabled: true,
        language: 'en',
        auto_ready: false,
        ...payload.preferences,
      },
    };

    return await userStorage.create(userProfile);
  }

  /**
   * Get user by ID
   */
 static async getUser(userId: string): Promise<UserProfile | null> {
   // First try to find by user_id (for UserProfile objects)
   const user = await userStorage.findByUserId(userId);
   if (user) {
     return user;
   }

   // Fallback to regular id search for compatibility
   return await userStorage.findById(userId);
 }

  /**
   * Update user profile
   */
  static async updateUser(userId: string, payload: UpdateUserProfilePayload): Promise<UserProfile> {
    const existingUser = await userStorage.findByUserId(userId);
    if (!existingUser) {
      throw new Error('USER_NOT_FOUND');
    }

    const updatedUser = await userStorage.update(userId, {
      ...payload,
      last_seen: new Date().toISOString(),
    });

    if (!updatedUser) {
      throw new Error('USER_NOT_FOUND');
    }

    return updatedUser;
  }

  /**
   * Find user by display name
   */
  static async findByDisplayName(displayName: string): Promise<UserProfile | null> {
    const users = await userStorage.findMany();
    return users.find(user => user.display_name === displayName) || null;
  }

  /**
   * Update user online status
   */
  static async updateOnlineStatus(userId: string, isOnline: boolean): Promise<UserProfile> {
    const existingUser = await userStorage.findByUserId(userId);
    if (!existingUser) {
      throw new Error('USER_NOT_FOUND');
    }

    const updatedUser = await userStorage.update(userId, {
      is_online: isOnline,
      last_seen: new Date().toISOString(),
    });

    if (!updatedUser) {
      throw new Error('USER_NOT_FOUND');
    }

    return updatedUser;
  }

  /**
   * Create user session
   */
  static async createSession(
    userId: string,
    displayName: string,
    avatarId?: string,
    lobbyId?: string
  ): Promise<UserSession> {
    const sessionId = uuidv4();
    const now = new Date().toISOString();

    const session: UserSession = {
      userId,
      displayName,
      avatarId,
      connectedAt: now,
      lastActivity: now,
      currentLobbyId: lobbyId,
    };

    await sessionStorage.create(session);
    return session;
  }

  /**
   * Update user session activity
   */
  static async updateSessionActivity(userId: string): Promise<void> {
    const sessions = await sessionStorage.findMany();
    const session = sessions.find(s => s.userId === userId);

    if (session) {
      await sessionStorage.update(session.userId, {
        lastActivity: new Date().toISOString(),
      });
    }
  }

  /**
   * End user session
   */
  static async endSession(userId: string): Promise<void> {
    const sessions = await sessionStorage.findMany();
    const session = sessions.find(s => s.userId === userId);

    if (session) {
      await sessionStorage.delete(session.userId);
    }
  }

  /**
   * Get active sessions
   */
  static async getActiveSessions(): Promise<UserSession[]> {
    return await sessionStorage.findMany();
  }

  /**
   * Validate display name availability
   */
  static async isDisplayNameAvailable(displayName: string, excludeUserId?: string): Promise<boolean> {
    const users = await userStorage.findMany();
    return !users.some(user =>
      user.display_name === displayName && user.user_id !== excludeUserId
    );
  }

  /**
   * Search users by display name
   */
  static async searchUsers(query: string, limit?: number): Promise<UserProfile[]> {
    const users = await userStorage.findMany();

    const filteredUsers = users.filter(user =>
      user.display_name.toLowerCase().includes(query.toLowerCase())
    );

    if (limit) {
      return filteredUsers.slice(0, limit);
    }

    return filteredUsers;
  }
}