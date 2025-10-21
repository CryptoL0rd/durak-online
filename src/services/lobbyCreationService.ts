// Placeholder for LobbyCreationService
import {
  CreateLobbyPayload,
  CreateLobbyResponse,
  Lobby,
  Player, // Importing Player type
  GameSettings, // Importing GameSettings
  LobbyStatus, // Import LobbyStatus enum
} from '../entities/lobby/lib/types';
import { ApiResponse } from '../shared/api/schema'; // Ensure ApiResponse is imported

export class LobbyCreationService {
  // The Promise return type is now ApiResponse<CreateLobbyResponse>
  async createLobby(payload: CreateLobbyPayload): Promise<ApiResponse<CreateLobbyResponse>> {
    console.log('Mock LobbyCreationService: createLobby called with:', payload);

    const mockGameSettings: GameSettings = {
      ruleSet: payload.game_settings.ruleSet,
      maxPlayers: payload.game_settings.maxPlayers,
    };

    const mockLobby: Lobby = {
      lobby_id: `mock-lobby-id-${Date.now()}`, // Use lobby_id instead of id
      name: payload.name,
      is_private: payload.is_private,
      capacity: payload.capacity,
      current_players: 1, // Creator is the first player
      created_by: payload.created_by,
      ruleSet: payload.game_settings.ruleSet, // Using ruleSet from game_settings
      players: [{ id: payload.created_by, username: 'Player1' }], // Mock player
      status: LobbyStatus.WAITING, // Use enum member for status
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      password: payload.password, // Include password if provided
      gameSettings: mockGameSettings, // Add gameSettings property to mockLobby
    };

    // Simulate a delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Return the mock lobby wrapped in ApiResponse
    const response: ApiResponse<CreateLobbyResponse> = {
      success: true,
      data: { lobby: mockLobby }, // Structure the response to include 'lobby' inside 'data'
      error: null,
    };
    return response;
  }
}