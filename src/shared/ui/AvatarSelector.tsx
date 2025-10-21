import React, { useState, useCallback } from 'react';
import { Button } from './Button';
import { profileApi, profileUtils, ProfileValidation } from '../../shared/api/profileService';
import { DEFAULT_AVATAR_CONFIG } from '../../entities/user-profile/lib/types';
import './AvatarSelector.css';

interface AvatarSelectorProps {
  currentAvatarId?: string;
  onAvatarSelect: (avatarId: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Avatar selection component for user profiles
 * Allows users to choose from default avatars or upload custom ones
 */
export function AvatarSelector({
  currentAvatarId,
  onAvatarSelect,
  disabled = false,
  className = ''
}: AvatarSelectorProps) {
  const [selectedAvatarId, setSelectedAvatarId] = useState<string | null>(currentAvatarId || null);
  const [customAvatarFile, setCustomAvatarFile] = useState<File | null>(null);
  const [customAvatarPreview, setCustomAvatarPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle default avatar selection
  const handleDefaultAvatarSelect = useCallback((avatarId: string) => {
    setSelectedAvatarId(avatarId);
    setCustomAvatarFile(null);
    setCustomAvatarPreview(null);
    setError(null);
    onAvatarSelect(avatarId);
  }, [onAvatarSelect]);

  // Handle random avatar selection
  const handleRandomAvatarSelect = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * DEFAULT_AVATAR_CONFIG.default_avatars.length);
    const randomAvatarId = DEFAULT_AVATAR_CONFIG.default_avatars[randomIndex];
    handleDefaultAvatarSelect(randomAvatarId);
  }, [handleDefaultAvatarSelect]);

  // Handle custom avatar file selection
  const handleCustomAvatarSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    const validation = ProfileValidation.validateAvatarFile(file);
    if (!validation.isValid) {
      setError(validation.errors.join(', '));
      return;
    }

    setCustomAvatarFile(file);
    setSelectedAvatarId(null);
    setError(null);

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setCustomAvatarPreview(previewUrl);

    // Auto-upload or let user confirm
    handleCustomAvatarUpload(file);
  }, []);

  // Handle custom avatar upload
  const handleCustomAvatarUpload = useCallback(async (file: File) => {
    setIsUploading(true);
    setError(null);

    try {
      const response = await profileApi.uploadAvatar(file);

      if (response.success) {
        const avatarId = `custom_${Date.now()}`;
        onAvatarSelect(avatarId);
      } else {
        setError(response.error || 'Failed to upload avatar');
      }
    } catch (err) {
      setError('Failed to upload avatar');
      console.error('Avatar upload error:', err);
    } finally {
      setIsUploading(false);
    }
  }, [onAvatarSelect]);

  // Get avatar URL for display
  const getAvatarUrl = useCallback((avatarId: string) => {
    if (customAvatarPreview && selectedAvatarId === null) {
      return customAvatarPreview;
    }
    return profileUtils.getAvatarUrl(avatarId);
  }, [customAvatarPreview, selectedAvatarId]);

  return (
    <div className={`avatar-selector ${className}`}>
      <div className="avatar-selector__header">
        <h3>Choose Avatar</h3>
        <p>Select a default avatar or upload your own</p>
      </div>

      {/* Default Avatars */}
      <div className="avatar-selector__section">
        <div className="avatar-selector__section-header">
          <h4>Default Avatars</h4>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleRandomAvatarSelect}
            disabled={disabled}
            className="avatar-selector__random-btn"
          >
            🎲 Random
          </Button>
        </div>
        <div className="avatar-selector__grid">
          {DEFAULT_AVATAR_CONFIG.default_avatars.map((avatarId) => (
            <button
              key={avatarId}
              type="button"
              className={`avatar-selector__item ${
                selectedAvatarId === avatarId ? 'avatar-selector__item--selected' : ''
              }`}
              onClick={() => handleDefaultAvatarSelect(avatarId)}
              disabled={disabled}
              aria-label={`Select avatar ${avatarId}`}
            >
              <img
                src={getAvatarUrl(avatarId)}
                alt={`Avatar ${avatarId}`}
                className="avatar-selector__image"
                onError={(e) => {
                  // Fallback to a default avatar if image fails to load
                  (e.target as HTMLImageElement).src = '/avatars/default.png';
                }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Custom Avatar Upload */}
      <div className="avatar-selector__section">
        <h4>Custom Avatar</h4>
        <div className="avatar-selector__upload">
          <input
            type="file"
            id="custom-avatar"
            accept={DEFAULT_AVATAR_CONFIG.allowed_formats.join(',')}
            onChange={handleCustomAvatarSelect}
            disabled={disabled || isUploading}
            className="avatar-selector__file-input"
          />
          <label htmlFor="custom-avatar" className="avatar-selector__upload-label">
            {customAvatarPreview ? (
              <img
                src={customAvatarPreview}
                alt="Custom avatar preview"
                className="avatar-selector__preview"
              />
            ) : (
              <div className="avatar-selector__upload-placeholder">
                <span>Click to upload</span>
                <small>Max size: {DEFAULT_AVATAR_CONFIG.max_custom_avatar_size / (1024 * 1024)}MB</small>
              </div>
            )}
          </label>

          {isUploading && (
            <div className="avatar-selector__uploading">
              <span>Uploading...</span>
            </div>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="avatar-selector__error">
          {error}
        </div>
      )}

      {/* Selected Avatar Display */}
      {(selectedAvatarId || customAvatarPreview) && (
        <div className="avatar-selector__selected">
          <h4>Selected Avatar</h4>
          <div className="avatar-selector__selected-display">
            <img
              src={selectedAvatarId ? getAvatarUrl(selectedAvatarId) : customAvatarPreview!}
              alt="Selected avatar"
              className="avatar-selector__selected-image"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelectedAvatarId(null);
                setCustomAvatarFile(null);
                setCustomAvatarPreview(null);
                setError(null);
                onAvatarSelect('');
              }}
              disabled={disabled}
            >
              Clear Selection
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}