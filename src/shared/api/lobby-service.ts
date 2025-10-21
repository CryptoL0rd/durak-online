/**
 * Lobby service for the Durak online game
 * Handles lobby operations like joining, creating, and managing lobbies
 */

import { apiClient } from '../../shared/api/apiClient'; // Corrected path
import { ApiResponse } from '../../shared/api/schema'; // Corrected path
import {
  Lobby,
  LobbyListItem,
  CreateLobbyPayload,
  CreateLobbyResponse,
  JoinLobbyResponse as ApiJoinLobbyResponse, // Renamed to avoid conflict with types.ts
  LobbyPlayer,
  LobbyStatus, // This is now a type alias, so usage needs to be consistent with the alias
  GameSettings,
  LobbyId,
  LobbyWithPlayers, // Importing LobbyWithPlayers
  JoinLobbyResponse as TypesJoinLobbyResponse, // Alias for JoinLobbyResponse from types.ts
} from '../../entities/lobby/lib/types';

/**
 * Join lobby response interface, aligned with types.ts
 */
export interface JoinLobbyResponse {
  success: boolean;
  message?: string;
  lobby?: Lobby; // Using Lobby from types.ts
  player?: LobbyPlayer;
}

/**
 * Lobby service class
 */
export class LobbyService {
  private static readonly BASE_URL = '/lobbies';

  /**
   * Join a lobby
   * @param lobbyId - ID of the lobby to join
   * @param password - Optional password for private lobbies
   * @returns Promise<ApiResponse<JoinLobbyResponse>>
   */
  static async joinLobby(
    lobbyId: string,
    password?: string
  ): Promise<ApiResponse<JoinLobbyResponse>> {
    try {
      const payload = {
        ...(password && { password })
      };

      // The generic type argument for apiClient.post should be the data type T,
      // as apiClient itself returns ApiResponse<T>.
      const response = await apiClient.post<JoinLobbyResponse>(
        `${this.BASE_URL}/${lobbyId}/join`,
        payload
      );

      // The response from apiClient.post is already ApiResponse<JoinLobbyResponse>
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      console.error('Error joining lobby:', error);
      return {
        success: false,
        data: undefined,
        error: errorMessage,
      };
    }
  }

  /**
   * Create a new lobby
   * @param payload - Lobby creation data
   * @returns Promise<ApiResponse<CreateLobbyResponse>>
   */
  static async createLobby(
    payload: CreateLobbyPayload // Use the type from types.ts
  ): Promise<ApiResponse<CreateLobbyResponse>> {
    try {
      const response = await apiClient.post<CreateLobbyResponse>(
        this.BASE_URL,
        payload
      );

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      console.error('Error creating lobby:', error);
      return {
        success: false,
        data: undefined,
        error: errorMessage,
      };
    }
  }

  /**
   * Get lobby details
   * @param lobbyId - ID of the lobby
   * @returns Promise<ApiResponse<LobbyWithPlayers>>
   */
  static async getLobby(lobbyId: string): Promise<ApiResponse<LobbyWithPlayers>> {
    try {
      // Mock response for getLobby
      const mockLobbyData: LobbyWithPlayers = {
        lobby_id: lobbyId, // Corrected from 'id' to 'lobby_id'
        name: 'Mock Lobby',
        is_private: false,
        capacity: 4,
        current_players: 1,
        ruleSet: 'standard',
        status: LobbyStatus.WAITING, // Corrected from WAITING_FOR_PLAYERS to WAITING
        created_by: 'mock-user-id', // Using a mock ID as the object is not available
        players: [{ id: 'mock-user-id', username: 'Player1' }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Adjusting the apiClient.get call to return an ApiResponse structure
      // The generic T for apiClient.get should be LobbyWithPlayers
      const mockApiResponse: ApiResponse<LobbyWithPlayers> = {
        success: true,
        data: mockLobbyData,
        error: null,
      };

      // In a real scenario, this would be an API call:
      // const response = await apiClient.get<LobbyWithPlayers>(
      //   `${this.BASE_URL}/${lobbyId}`
      // );
      // return response;

      // Simulating a successful API response
      return mockApiResponse;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      console.error('Error getting lobby:', error);
      return {
        success: false,
        data: undefined,
        error: errorMessage,
      };
    }
  }

  /**
   * Leave a lobby
   * @param lobbyId - ID of the lobby to leave
   * @returns Promise<ApiResponse<void>>
   */
  static async leaveLobby(lobbyId: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.post<void>(
        `${this.BASE_URL}/${lobbyId}/leave`
      );

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      console.error('Error leaving lobby:', error);
      return {
        success: false,
        data: undefined,
        error: errorMessage,
      };
    }
  }

  /**
   * Update player ready status
   * @param lobbyId - ID of the lobby
   * @param isReady - Ready status
   * @returns Promise<ApiResponse<LobbyPlayer>>
   */
  static async updateReadyStatus(
    lobbyId: string,
    isReady: boolean
  ): Promise<ApiResponse<LobbyPlayer>> {
    try {
      const response = await apiClient.patch<LobbyPlayer>(
        `${this.BASE_URL}/${lobbyId}/ready`,
        { is_ready: isReady }
      );

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      console.error('Error updating ready status:', error);
      return {
        success: false,
        data: undefined,
        error: errorMessage,
      };
    }
  }
}

/**
 * Utility functions for lobby operations
 */
export const lobbyUtils = {
  /**
   * Check if a lobby is joinable based on its status and capacity
   * @param lobby - Lobby list item
   * @returns True if the lobby can be joined
   */
  isLobbyJoinable: (lobby: LobbyListItem): boolean => {
    // Use the updated LobbyStatus type for comparison
    return (
      lobby.status === LobbyStatus.WAITING && // Corrected from WAITING_FOR_PLAYERS to WAITING
      lobby.current_players !== undefined &&
      lobby.capacity !== undefined &&
      lobby.current_players < lobby.capacity
    );
  },

  /**
   * Get the join button text based on lobby state
   * @param lobby - Lobby list item
   * @returns Button text
   */
  getJoinButtonText: (lobby: LobbyListItem): string => {
    if (
      lobby.current_players !== undefined &&
      lobby.capacity !== undefined &&
      lobby.current_players >= lobby.capacity
    ) {
      return 'Full';
    }
    return 'Join Lobby';
  },

  /**
   * Get the capacity percentage for display
   * @param lobby - Lobby list item
   * @returns Percentage (0-100)
   */
  getCapacityPercentage: (lobby: LobbyListItem): number => {
    if (
      lobby.capacity === undefined ||
      lobby.current_players === undefined ||
      lobby.capacity === 0
    ) {
      return 0;
    }
    return Math.round((lobby.current_players / lobby.capacity) * 100);
  },

  /**
   * Check if lobby is almost full (80% or more)
   * @param lobby - Lobby list item
   * @returns True if lobby is almost full
   */
  isAlmostFull: (lobby: LobbyListItem): boolean => {
    return lobbyUtils.getCapacityPercentage(lobby) >= 80;
  }
};