import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LobbyFormData,
  Lobby,
  CreateLobbyResponse,
  GameSettings,
  CreateLobbyPayload,
  Player,
} from '../../../entities/lobby/lib/types';
import { useZustandStore } from '../../../app/store';
import { useNotification } from '../../../shared/lib/notifications';
import { cn } from '../../../shared/lib/utils';
import { getPasswordStrength, validatePassword } from '../../../shared/lib/password-utils';
import { LobbyCreationService } from '../../../services/lobbyCreationService';
import { ApiResponse } from '../../../shared/api/schema';

interface FormErrors {
  name?: string;
  capacity?: string;
  password?: string;
  confirmPassword?: string;
  ruleSet?: string;
  is_private?: string;
}

interface CreateLobbyFormProps {
  onCreateLobbySuccess: (lobby: Lobby) => void;
}

const defaultFormData: LobbyFormData = {
  name: '',
  is_private: false,
  capacity: 4,
  ruleSet: 'standard',
  password: '',
  confirmPassword: '',
};

const CreateLobbyForm: React.FC<CreateLobbyFormProps> = ({ onCreateLobbySuccess }) => {
  const navigate = useNavigate();
  const showNotification = useNotification();

  const currentUserId = useZustandStore((state) => state.user?.user_id);

  const [formData, setFormData] = useState<LobbyFormData>(defaultFormData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const lobbyCreationService = new LobbyCreationService();

  const validateForm = useCallback(() => {
    let formErrors: FormErrors = {};
    if (!formData.name.trim()) {
      formErrors.name = 'Lobby name is required.';
    }
    const capacityNum = Number(formData.capacity);
    if (isNaN(capacityNum) || capacityNum < 2 || capacityNum > 6) {
      formErrors.capacity = 'Capacity must be between 2 and 6 players.';
    }
    if (!formData.ruleSet) {
      formErrors.ruleSet = 'Rule set is required.';
    }

    if (formData.is_private) {
      const passwordError = validatePassword(formData.password || '');
      if (passwordError) {
        formErrors.password = passwordError;
      }
      if (formData.confirmPassword !== formData.password) {
        formErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    setErrors(formErrors);
    return Object.keys(formErrors).length === 0;
  }, [formData]);

  const handleInputChange = useCallback((field: keyof LobbyFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setFormData((prev: LobbyFormData) => ({ ...prev, [field]: value }));

    if (errors[field as keyof FormErrors]) {
      setErrors((prev: FormErrors) => ({ ...prev, [field]: undefined }));
    }
  }, [errors]);

  const handleCheckboxChange = useCallback((field: keyof LobbyFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.checked;
    setFormData((prev: LobbyFormData) => ({ ...prev, [field]: value }));
    if (field === 'is_private' && errors.password) {
      setErrors((prev: FormErrors) => ({ ...prev, password: undefined, confirmPassword: undefined }));
    }
  }, [errors]);

  const handleNumberChange = useCallback((field: keyof LobbyFormData) => (value: number | string) => {
    setFormData((prev: LobbyFormData) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev: FormErrors) => ({ ...prev, [field]: undefined }));
    }
  }, []);

  useEffect(() => {
    if (formData.password) {
      setPasswordStrength(getPasswordStrength(formData.password));
    } else {
      setPasswordStrength(0);
    }
  }, [formData.password]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!currentUserId) {
      showNotification('You must be logged in to create a lobby.', 'error');
      setIsSubmitting(false);
      return;
    }

    if (validateForm()) {
      try {
        const payload: CreateLobbyPayload = {
          name: formData.name.trim(),
          is_private: formData.is_private,
          capacity: Number(formData.capacity),
          created_by: currentUserId,
          game_settings: {
            ruleSet: formData.ruleSet,
            maxPlayers: Number(formData.capacity),
          },
          password: formData.is_private ? formData.password?.trim() : undefined,
        };

        if (!payload.game_settings.ruleSet) {
          throw new Error('Invalid game settings');
        }

        // The service now returns ApiResponse<CreateLobbyResponse>
        const response = await lobbyCreationService.createLobby(payload);

        if (response.success && response.data) {
          // response.data should contain the lobby object directly, conforming to CreateLobbyResponse
          // CreateLobbyResponse has a 'lobby' property which is of type Lobby
          const lobby: Lobby = response.data.lobby;
          showNotification('Lobby created successfully!', 'success');
          // Use lobby.lobby_id for navigation
          const lobbyUrl = `${window.location.origin}/lobbies/${lobby.lobby_id}`;
          console.log('Lobby created successfully:', lobby);
          setFormData(defaultFormData);
          setFormData((prev: LobbyFormData) => ({ ...prev, password: '', confirmPassword: '' }));

          navigate('/lobbies');
        } else if (response.error) {
          const errorMessage = response.error;
          showNotification(`Error: ${errorMessage}`, 'error');
        } else {
          showNotification('Failed to create lobby due to an unknown error. Please try again.', 'error');
        }
      } catch (error: any) {
        console.error('Error creating lobby:', error);
        const errorMessage = error.message || 'An unexpected error occurred.';
        showNotification(`Error: ${errorMessage}`, 'error');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800">Create New Lobby</h2>

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Lobby Name</label>
        <input
          type="text"
          id="name"
          value={formData.name}
          onChange={handleInputChange('name')}
          required
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="is_private"
            checked={formData.is_private}
            onChange={handleCheckboxChange('is_private')}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
          <label htmlFor="is_private" className="ml-2 block text-sm font-medium text-gray-700">Private Lobby</label>
        </div>
      </div>

      {formData.is_private && (
        <div className="space-y-4">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              id="password"
              value={formData.password || ''}
              onChange={handleInputChange('password')}
              required={formData.is_private}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
            {passwordStrength > 0 && (
              <div className="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700 mt-1">
                <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${Math.min(passwordStrength * 10, 100)}%` }}></div>
              </div>
            )}
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              value={formData.confirmPassword || ''}
              onChange={handleInputChange('confirmPassword')}
              required={formData.is_private}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
            {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="capacity" className="block text-sm font-medium text-gray-700">Capacity</label>
        <div className="flex items-center space-x-2">
          {[2, 3, 4, 5, 6].map((cap) => (
            <button
              key={cap}
              type="button"
              onClick={() => handleNumberChange('capacity')(cap)}
              className={cn(
                'px-3 py-1 border rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2',
                formData.capacity === cap
                  ? 'bg-blue-500 text-white border-blue-500 focus:ring-blue-500'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 focus:ring-blue-500'
              )}
            >
              {cap}
            </button>
          ))}
        </div>
        {errors.capacity && <p className="text-red-500 text-sm mt-1">{errors.capacity}</p>}
      </div>

      <div>
        <label htmlFor="ruleSet" className="block text-sm font-medium text-gray-700">Rule Set</label>
        <select
          id="ruleSet"
          value={formData.ruleSet}
          onChange={handleInputChange('ruleSet')}
          required
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
        >
          <option value="standard">Standard Rules</option>
          <option value="custom">Custom Rules</option>
        </select>
        {errors.ruleSet && <p className="text-red-500 text-sm mt-1">{errors.ruleSet}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Creating...' : 'Create Lobby'}
      </button>
    </form>
  );
};

export { CreateLobbyForm };