/**
 * User Profile Management Service
 * Handles all profile-related API operations including CRUD operations and avatar management
 */

import { apiClient } from './apiClient';
import { ApiResponse } from './schema';
import {
  UserProfile,
  CreateUserProfilePayload,
  UpdateUserProfilePayload,
  UserStatus,
  UserStats,
  UserProfileFormData,
  UserProfileError,
  DEFAULT_DISPLAY_NAME_VALIDATION,
  DEFAULT_AVATAR_CONFIG,
  DisplayNameValidation,
  AvatarConfig,
} from '../../entities/user-profile/lib/types';

// Profile API endpoints
const PROFILE_ENDPOINTS = {
  profile: '/profile',
  profileById: (userId: string) => `/profile/${userId}`,
  updateProfile: '/profile',
  deleteProfile: '/profile',
  avatar: '/profile/avatar',
  uploadAvatar: '/profile/avatar/upload',
  deleteAvatar: '/profile/avatar',
  status: '/profile/status',
  stats: '/profile/stats',
  preferences: '/profile/preferences',
} as const;

// Profile validation utilities
export class ProfileValidation {
  private static displayNameRules: DisplayNameValidation = DEFAULT_DISPLAY_NAME_VALIDATION;

  static setDisplayNameRules(rules: DisplayNameValidation): void {
    this.displayNameRules = rules;
  }

  static validateDisplayName(displayName: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (displayName.length < this.displayNameRules.minLength) {
      errors.push(`Display name must be at least ${this.displayNameRules.minLength} characters long`);
    }

    if (displayName.length > this.displayNameRules.maxLength) {
      errors.push(`Display name must be no more than ${this.displayNameRules.maxLength} characters long`);
    }

    if (!this.displayNameRules.allowedCharacters.test(displayName)) {
      errors.push('Display name contains invalid characters');
    }

    const lowerDisplayName = displayName.toLowerCase();
    for (const word of this.displayNameRules.prohibitedWords) {
      if (lowerDisplayName.includes(word.toLowerCase())) {
        errors.push(`Display name cannot contain "${word}"`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  static validateAvatarFile(file: File): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!DEFAULT_AVATAR_CONFIG.allowed_formats.includes(file.type)) {
      errors.push(`Avatar must be one of: ${DEFAULT_AVATAR_CONFIG.allowed_formats.join(', ')}`);
    }

    if (file.size > DEFAULT_AVATAR_CONFIG.max_custom_avatar_size) {
      const maxSizeMB = DEFAULT_AVATAR_CONFIG.max_custom_avatar_size / (1024 * 1024);
      errors.push(`Avatar must be smaller than ${maxSizeMB}MB`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// Main Profile Service Class
export class ProfileService {
  // Get current user's profile
  static async getCurrentProfile(): Promise<ApiResponse<UserProfile>> {
    return apiClient.get<UserProfile>(PROFILE_ENDPOINTS.profile);
  }

  // Get profile by user ID
  static async getProfileById(userId: string): Promise<ApiResponse<UserProfile>> {
    return apiClient.get<UserProfile>(PROFILE_ENDPOINTS.profileById(userId));
  }

  // Create new user profile
  static async createProfile(payload: CreateUserProfilePayload): Promise<ApiResponse<UserProfile>> {
    // Validate display name before sending
    const validation = ProfileValidation.validateDisplayName(payload.display_name);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors.join(', '),
      };
    }

    return apiClient.post<UserProfile>(PROFILE_ENDPOINTS.profile, payload);
  }

  // Update user profile
  static async updateProfile(payload: UpdateUserProfilePayload): Promise<ApiResponse<UserProfile>> {
    // Validate display name if provided
    if (payload.display_name) {
      const validation = ProfileValidation.validateDisplayName(payload.display_name);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.errors.join(', '),
        };
      }
    }

    return apiClient.put<UserProfile>(PROFILE_ENDPOINTS.updateProfile, payload);
  }

  // Delete user profile
  static async deleteProfile(): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(PROFILE_ENDPOINTS.deleteProfile);
  }

  // Upload avatar
  static async uploadAvatar(file: File): Promise<ApiResponse<{ avatar_url: string }>> {
    // Validate file before uploading
    const validation = ProfileValidation.validateAvatarFile(file);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors.join(', '),
      };
    }

    return apiClient.upload<{ avatar_url: string }>(PROFILE_ENDPOINTS.uploadAvatar, file);
  }

  // Delete avatar
  static async deleteAvatar(): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(PROFILE_ENDPOINTS.deleteAvatar);
  }

  // Update user status
  static async updateStatus(status: Partial<UserStatus>): Promise<ApiResponse<UserStatus>> {
    return apiClient.patch<UserStatus>(PROFILE_ENDPOINTS.status, status);
  }

  // Get user statistics
  static async getUserStats(userId?: string): Promise<ApiResponse<UserStats>> {
    const endpoint = userId ? `${PROFILE_ENDPOINTS.stats}/${userId}` : PROFILE_ENDPOINTS.stats;
    return apiClient.get<UserStats>(endpoint);
  }

  // Update user preferences
  static async updatePreferences(preferences: any): Promise<ApiResponse<UserProfile>> {
    return apiClient.patch<UserProfile>(PROFILE_ENDPOINTS.preferences, { preferences });
  }

  // Search users by display name
  static async searchUsers(query: string, limit = 10): Promise<ApiResponse<UserProfile[]>> {
    return apiClient.get<UserProfile[]>(`${PROFILE_ENDPOINTS.profile}/search`, {
      params: { q: query, limit },
    } as any);
  }
}

// Convenience functions for common operations
export const profileApi = {
  getProfile: ProfileService.getCurrentProfile,
  getProfileById: ProfileService.getProfileById,
  createProfile: ProfileService.createProfile,
  updateProfile: ProfileService.updateProfile,
  deleteProfile: ProfileService.deleteProfile,
  uploadAvatar: ProfileService.uploadAvatar,
  deleteAvatar: ProfileService.deleteAvatar,
  updateStatus: ProfileService.updateStatus,
  getStats: ProfileService.getUserStats,
  updatePreferences: ProfileService.updatePreferences,
  searchUsers: ProfileService.searchUsers,
};

// Form data transformation utilities
export const profileUtils = {
  // Transform API profile data to form data
  profileToFormData: (profile: UserProfile): UserProfileFormData => ({
    display_name: profile.display_name,
    email: profile.email,
    avatar_id: profile.avatar_id,
  }),

  // Transform form data to API payload
  formDataToUpdatePayload: (formData: UserProfileFormData): UpdateUserProfilePayload => ({
    display_name: formData.display_name,
    email: formData.email,
    avatar_id: formData.avatar_id,
  }),

  // Get avatar URL from avatar ID
  getAvatarUrl: (avatarId?: string): string => {
    if (!avatarId) return '/avatars/default.png';
    return `${DEFAULT_AVATAR_CONFIG.default_avatars.includes(avatarId)
      ? '/avatars'
      : '/uploads/avatars'}/${avatarId}.png`;
  },

  // Format last seen time
  formatLastSeen: (lastSeen: string): string => {
    const date = new Date(lastSeen);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;

    return date.toLocaleDateString();
  },
};