import { io, Socket } from 'socket.io-client';
import { ChatMessage, EditMessagePayload, TypingIndicator, EmojiReaction } from '../../entities/chat/lib/types';
import { LobbyListItem, LobbyId, LobbyStatus } from '../../entities/lobby/lib/types';
import { UserProfile } from '../../entities/user-profile/lib/types';

export type WebSocketMessage = {
  type: string;
  payload: any;
};

export type WebSocketEventHandlers = {
  onLobbyUpdate?: (data: LobbyStatus) => void;
  onGameUpdate?: (data: any) => void;
  onUserTyping?: (data: { lobbyId: LobbyId; userId: string; typing: boolean }) => void;
  onEmojiReaction?: (data: { lobbyId: LobbyId; userId: string; emoji: string }) => void;
  onChatMessage?: (data: ChatMessage) => void;
  onDirectMessage?: (data: { fromUser: UserProfile; message: string }) => void;
  onPlayerJoined?: (data: { lobbyId: LobbyId; player: UserProfile }) => void;
  onPlayerLeft?: (data: { lobbyId: LobbyId; userId: string }) => void;
  onError?: (error: string) => void;
  onLobbyCreated?: (lobbyId: LobbyId) => void;
  onLobbyJoined?: (lobbyId: LobbyId) => void;
  onGameStart?: (lobbyId: LobbyId) => void;
  onConnectionStatusChange?: (isConnected: boolean) => void;
};

class MockWebSocketService {
  private socket: Socket | null = null;
  public handlers: WebSocketEventHandlers = {};
  public isConnected: boolean = false;

  connect(url: string, token: string[]) {
    console.log('WebSocket attempting to connect...');
    this.isConnected = true;
    this.handlers.onConnectionStatusChange?.(true);
    console.log('WebSocket connected.');

    setTimeout(() => {
      const mockLobbyStatus: LobbyStatus = {
        id: 'mock-lobby-id',
        name: 'Mock Lobby',
        players: [],
        maxPlayers: 4,
        status: LobbyStatus.WAITING,
        deck: [],
        cards_in_play: [],
        current_player_id: null,
        turn: null,
        trump_card: null,
        rules: {},
        game_started: false,
        game_id: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.handlers.onLobbyJoined?.('mock-lobby-id');
      this.handlers.onLobbyUpdate?.(mockLobbyStatus);
    }, 500);
  }

  disconnect() {
    console.log('WebSocket disconnecting...');
    this.isConnected = false;
    this.handlers.onConnectionStatusChange?.(false);
    console.log('WebSocket disconnected.');
  }

  on<K extends keyof WebSocketEventHandlers>(event: K, handler: WebSocketEventHandlers[K]) {
    this.handlers[event] = handler as any;
  }

  send(event: string, payload: any) {
    if (!this.isConnected) {
      console.warn('WebSocket not connected. Cannot emit event:', event);
      return;
    }
    console.log(`WebSocket emitting event: ${event}`, payload);
    if (event === 'sendMessage') {
      const messagePayload = payload as ChatMessage;
      this.handlers.onChatMessage?.(messagePayload);
    } else if (event === 'typing') {
      const typingPayload = payload as { lobbyId: LobbyId; userId: string; typing: boolean };
      this.handlers.onUserTyping?.(typingPayload);
    } else if (event === 'sendEmojiReaction') {
      const reactionPayload = payload as { lobbyId: LobbyId; userId: string; emoji: string };
      this.handlers.onEmojiReaction?.(reactionPayload);
    } else if (event === 'joinLobby') {
        const joinPayload = payload as { lobbyId: LobbyId };
        this.handlers.onLobbyJoined?.(joinPayload.lobbyId);
    } else if (event === 'createLobby') {
        const createPayload = payload as { lobbyId: LobbyId };
        this.handlers.onLobbyCreated?.(createPayload.lobbyId);
    }
  }

  simulateMessage(message: WebSocketMessage) {
    console.log('WebSocket simulating incoming message:', message);
    switch (message.type) {
      case 'ChatMessage':
        this.handlers.onChatMessage?.(message.payload as ChatMessage);
        break;
      case 'LobbyUpdate':
        this.handlers.onLobbyUpdate?.(message.payload as LobbyStatus);
        break;
      case 'TypingIndicator':
        this.handlers.onUserTyping?.(message.payload as { lobbyId: LobbyId; userId: string; typing: boolean });
        break;
      case 'EmojiReaction':
        this.handlers.onEmojiReaction?.(message.payload as { lobbyId: LobbyId; userId: string; emoji: string });
        break;
      case 'PlayerJoined':
        this.handlers.onPlayerJoined?.(message.payload as { lobbyId: LobbyId; player: UserProfile });
        break;
      case 'PlayerLeft':
        this.handlers.onPlayerLeft?.(message.payload as { lobbyId: LobbyId; userId: string });
        break;
      case 'GameStart':
        this.handlers.onGameStart?.(message.payload as LobbyId);
        break;
      default:
        console.warn('Unknown message type:', message.type);
    }
  }

  simulateError(error: string) {
    this.handlers.onError?.(error);
  }
}

export const webSocketService = new MockWebSocketService();
export type { WebSocketEventHandlers, WebSocketMessage };