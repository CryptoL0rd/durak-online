import {
  CreateLobbyPayload,
  CreateLobbyResponse,
  Lobby,
  LobbyError,
  LobbyFormData,
  LobbyStatus, // Ensure LobbyStatus is imported
} from '../../entities/lobby/lib/types';
import { apiClient } from '../../../shared/api/apiClient';
import { ApiResponse } from '../../../shared/api/schema'; // Import ApiResponse

// Assuming lobbyCreationService will be replaced by API calls here.

// Mock function to simulate API call for lobby creation
export const createLobbyAPI = async (
  formData: LobbyFormData
): Promise<ApiResponse<CreateLobbyResponse | LobbyError>> => {
  console.log('Mock API call: createLobbyAPI with', formData);

  const payload: CreateLobbyPayload = {
    name: formData.name.trim(),
    is_private: formData.is_private, // Corrected from isPrivate
    capacity: Number(formData.capacity),
    created_by: 'mock-user-id', // Replace with actual user ID logic
    game_settings: {
      ruleSet: formData.ruleSet,
      maxPlayers: Number(formData.capacity), // Using capacity for maxPlayers in game settings
    },
    password: formData.is_private ? formData.password?.trim() : undefined,
  };

  // Simulate API delay and response
  await new Promise(resolve => setTimeout(resolve, 500));

  // Simulate successful creation
  const mockLobby: Lobby = {
    id: `mock-lobby-id-${Date.now()}`,
    name: payload.name,
    is_private: payload.is_private,
    capacity: payload.capacity,
    current_players: 1, // Creator is the first player
    created_by: payload.created_by,
    ruleSet: payload.game_settings.ruleSet,
    // maxPlayers is part of GameSettings, not directly on Lobby
    players: [{ id: payload.created_by, username: 'Player1' }], // Mock player
    status: LobbyStatus.WAITING_FOR_PLAYERS,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    password: payload.password,
  };

  // Wrap the response in ApiResponse
  return {
    success: true,
    data: { lobby: mockLobby } as CreateLobbyResponse, // Type assertion for data
    error: null,
  };
};

// Add other mock API functions if needed