import { apiClient } from './apiClient';
import { ApiResponse } from '../../lib/api';
import { LobbyListItem, LobbyId, LobbyStatus } from '../../entities/lobby/lib/types';

const lobbiesApi = {
  getLobbies: async (): Promise<ApiResponse<LobbyListItem[]>> => {
    console.log('Mock API: Fetching lobbies');
    await new Promise(resolve => setTimeout(resolve, 50));
    const mockLobbies: LobbyListItem[] = [
      {
        name: 'Awesome Game Room',
        status: LobbyStatus.WAITING,
        // Removed 'players' and 'maxPlayers' as they are not in LobbyListItem
        createdAt: new Date().toISOString(),
      },
      {
        name: 'Strategy Zone',
        status: LobbyStatus.WAITING,
        // Removed 'players' and 'maxPlayers' as they are not in LobbyListItem
        createdAt: new Date().toISOString(),
      },
    ];
    return { success: true, data: mockLobbies, error: null };
  },

  getLobbyById: async (lobbyId: LobbyId): Promise<ApiResponse<LobbyListItem>> => {
    console.log(`Mock API: Fetching lobby ${lobbyId}`);
    await new Promise(resolve => setTimeout(resolve, 50));
    const mockLobby: LobbyListItem = {
      name: 'Specific Lobby',
      status: LobbyStatus.WAITING,
      // Removed 'players' and 'maxPlayers' as they are not in LobbyListItem
      createdAt: new Date().toISOString(),
    };
    if (lobbyId === 'non-existent-lobby') {
      return { success: false, error: 'Lobby not found', data: null };
    }
    return { success: true, data: mockLobby, error: null };
  },

  createLobby: async (lobbyData: Omit<LobbyListItem, 'id'>): Promise<ApiResponse<{ id: LobbyId }>> => {
    console.log('Mock API: Creating lobby', lobbyData);
    await new Promise(resolve => setTimeout(resolve, 50));
    const newLobbyId: LobbyId = `new-lobby-${Date.now()}`;
    return { success: true, data: { id: newLobbyId }, error: null };
  },

  leaveLobby: async (lobbyId: LobbyId): Promise<ApiResponse<void>> => {
    console.log(`Mock API: Leaving lobby ${lobbyId}`);
    await new Promise(resolve => setTimeout(resolve, 50));
    return { success: true, data: undefined, error: null };
  },
};

export { lobbiesApi };