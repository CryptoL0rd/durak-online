import { webSocketService, WebSocketEventHandlers } from './websocket';
import { LobbyId, LobbyStatus, LobbyListItem } from '../../entities/lobby/lib/types';
import { UserProfile } from '../../entities/user-profile/lib/types';

// Define specific handlers for lobby real-time events
type LobbyRealtimeHandlers = Pick<
  WebSocketEventHandlers,
  | 'onLobbyUpdate'
  | 'onLobbyCreated'
  | 'onLobbyJoined'
  | 'onPlayerJoined'
  | 'onPlayerLeft'
  | 'onGameStart'
  | 'onError'
  | 'onConnectionStatusChange'
>;

export const setupLobbyRealtimeHandlers = (handlers: LobbyRealtimeHandlers) => {
  if (handlers.onLobbyUpdate) {
    webSocketService.on('onLobbyUpdate', handlers.onLobbyUpdate);
  }
  if (handlers.onLobbyCreated) {
    webSocketService.on('onLobbyCreated', handlers.onLobbyCreated);
  }
  if (handlers.onLobbyJoined) {
    webSocketService.on('onLobbyJoined', handlers.onLobbyJoined);
  }
  if (handlers.onPlayerJoined) {
    webSocketService.on('onPlayerJoined', handlers.onPlayerJoined);
  }
  if (handlers.onPlayerLeft) {
    webSocketService.on('onPlayerLeft', handlers.onPlayerLeft);
  }
  if (handlers.onGameStart) {
    webSocketService.on('onGameStart', handlers.onGameStart);
  }
  if (handlers.onError) {
    webSocketService.on('onError', handlers.onError);
  }
  if (handlers.onConnectionStatusChange) {
    webSocketService.on('onConnectionStatusChange', handlers.onConnectionStatusChange);
  }
};

export const joinLobby = (lobbyId: LobbyId) => {
  console.log(`Attempting to join lobby: ${lobbyId}`);
  webSocketService.send('joinLobby', { lobbyId });
};

export const createLobby = (lobbyData: Omit<LobbyListItem, 'id'>) => {
  console.log('Attempting to create lobby:', lobbyData);
  webSocketService.send('createLobby', lobbyData);
};

export const leaveLobby = (lobbyId: LobbyId) => {
  console.log(`Attempting to leave lobby: ${lobbyId}`);
  webSocketService.send('leaveLobby', { lobbyId });
};

export const startGame = (lobbyId: LobbyId) => {
  console.log(`Attempting to start game in lobby: ${lobbyId}`);
  webSocketService.send('startGame', { lobbyId });
};

// Simulate a player joining for testing purposes
export const simulatePlayerJoin = (lobbyId: LobbyId, player: UserProfile) => {
  webSocketService.simulateMessage({
    type: 'PlayerJoined',
    payload: { lobbyId, player },
  });
};

// Simulate a player leaving for testing purposes
export const simulatePlayerLeave = (lobbyId: LobbyId, userId: string) => {
  webSocketService.simulateMessage({
    type: 'PlayerLeft',
    payload: { lobbyId, userId },
  });
};

// Simulate an error for testing purposes
export const simulateLobbyError = (errorMessage: string) => {
  webSocketService.simulateError(errorMessage);
};