import React, { useState, useEffect } from 'react';
import { AvatarSelector } from '../../shared/ui/AvatarSelector';
import { Button } from '../../shared/ui/Button';
import { Input } from '../../shared/ui/Input';
import { profileApi, profileUtils } from '../../shared/api/profileService';
import { UserProfile, UpdateUserProfilePayload } from '../../entities/user-profile/lib/types';
import './index.css';

/**
 * Profile Settings Page Component
 * Allows users to view and edit their profile information
 */
export function ProfileSettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState({
    display_name: '',
    email: '',
    avatar_id: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load user profile on component mount
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const response = await profileApi.getProfile();
      if (response.success && response.data) {
        setProfile(response.data);
        const profileFormData = profileUtils.profileToFormData(response.data);
        setFormData({
          display_name: profileFormData.display_name,
          email: profileFormData.email || '',
          avatar_id: profileFormData.avatar_id || '',
        });
      } else {
        setErrors({ general: response.error || 'Failed to load profile' });
      }
    } catch (error) {
      setErrors({ general: 'Failed to load profile' });
      console.error('Profile load error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (field: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    // Clear success message when user makes changes
    if (successMessage) {
      setSuccessMessage(null);
    }
  };

  // Handle avatar selection
  const handleAvatarSelect = (avatarId: string) => {
    setFormData(prev => ({ ...prev, avatar_id: avatarId }));
    if (errors.avatar_id) {
      setErrors(prev => ({ ...prev, avatar_id: '' }));
    }
    if (successMessage) {
      setSuccessMessage(null);
    }
  };

  // Validate form data
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.display_name.trim()) {
      newErrors.display_name = 'Display name is required';
    } else if (formData.display_name.length < 2) {
      newErrors.display_name = 'Display name must be at least 2 characters';
    } else if (formData.display_name.length > 20) {
      newErrors.display_name = 'Display name must be no more than 20 characters';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    setErrors({});
    setSuccessMessage(null);

    try {
      const payload: UpdateUserProfilePayload = {
        display_name: formData.display_name,
        avatar_id: formData.avatar_id || undefined,
      };

      if (formData.email) {
        payload.email = formData.email;
      }

      const response = await profileApi.updateProfile(payload);

      if (response.success && response.data) {
        setProfile(response.data);
        setSuccessMessage('Profile updated successfully!');
        // Clear success message after 3 seconds
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setErrors({ general: response.error || 'Failed to update profile' });
      }
    } catch (error) {
      setErrors({ general: 'Failed to update profile' });
      console.error('Profile update error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle profile deletion
  const handleDeleteProfile = async () => {
    if (!confirm('Are you sure you want to delete your profile? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await profileApi.deleteProfile();
      if (response.success) {
        // Redirect to home or login page
        window.location.href = '/';
      } else {
        setErrors({ general: response.error || 'Failed to delete profile' });
      }
    } catch (error) {
      setErrors({ general: 'Failed to delete profile' });
      console.error('Profile delete error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="profile-settings-page">
        <div className="profile-settings-page__loading">
          Loading profile...
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-settings-page">
        <div className="profile-settings-page__error">
          Failed to load profile. Please try again.
        </div>
      </div>
    );
  }

  return (
    <div className="profile-settings-page">
      <div className="profile-settings-page__container">
        <div className="profile-settings-page__header">
          <h1>Profile Settings</h1>
          <p>Manage your profile information and preferences</p>
        </div>

        <form onSubmit={handleSubmit} className="profile-settings-page__form">
          {/* Avatar Section */}
          <div className="profile-settings-page__section">
            <h2>Avatar</h2>
            <AvatarSelector
              currentAvatarId={formData.avatar_id}
              onAvatarSelect={handleAvatarSelect}
              disabled={isSaving}
            />
          </div>

          {/* Profile Information */}
          <div className="profile-settings-page__section">
            <h2>Profile Information</h2>

            <div className="profile-settings-page__form-group">
              <Input
                label="Display Name"
                value={formData.display_name}
                onChange={(value) => handleInputChange('display_name', value)}
                error={errors.display_name}
                disabled={isSaving}
                required
              />
            </div>

            <div className="profile-settings-page__form-group">
              <Input
                label="Email (Optional)"
                type="email"
                value={formData.email}
                onChange={(value) => handleInputChange('email', value)}
                error={errors.email}
                disabled={isSaving}
              />
            </div>
          </div>

          {/* Account Information (Read-only) */}
          <div className="profile-settings-page__section">
            <h2>Account Information</h2>
            <div className="profile-settings-page__info">
              <div className="profile-settings-page__info-item">
                <label>User ID:</label>
                <span>{profile.user_id}</span>
              </div>
              <div className="profile-settings-page__info-item">
                <label>Member Since:</label>
                <span>{new Date(profile.created_at).toLocaleDateString()}</span>
              </div>
              <div className="profile-settings-page__info-item">
                <label>Status:</label>
                <span className={profile.is_online ? 'online' : 'offline'}>
                  {profile.is_online ? 'Online' : 'Offline'}
                </span>
              </div>
              <div className="profile-settings-page__info-item">
                <label>Last Seen:</label>
                <span>{profileUtils.formatLastSeen(profile.last_seen)}</span>
              </div>
            </div>
          </div>

          {/* Error and Success Messages */}
          {errors.general && (
            <div className="profile-settings-page__error-message">
              {errors.general}
            </div>
          )}

          {successMessage && (
            <div className="profile-settings-page__success-message">
              {successMessage}
            </div>
          )}

          {/* Action Buttons */}
          <div className="profile-settings-page__actions">
            <Button
              type="submit"
              variant="primary"
              disabled={isSaving}
              className="profile-settings-page__save-button"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={handleDeleteProfile}
              disabled={isSaving}
              className="profile-settings-page__delete-button"
            >
              Delete Profile
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}