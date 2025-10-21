import { nanoid } from 'nanoid';
// WebSocket and WebSocketPair are globally available in the Workers environment
// import { WebSocket, WebSocketPair } from '@cloudflare/workers-types';
import { Lobby, LobbyWithPlayers, LobbyPlayer } from '../../../backend/src/types/index'; // Import necessary types from backend
import { LobbyStatus, GameSettings } from '../../../backend/src/types/index';
import { ChatMessage, ChatParticipant } from '../../../src/entities/chat/lib/types';
import { lobbyStorage } from '../services/storage.js'; // Import lobbyStorage

const now = new Date(); // Declare 'now' at the top scope

// Assuming LobbyService, MessageService, UserService are correctly imported and defined elsewhere
import { LobbyService } from '../services/lobby-service';
import { MessageService } from '../services/message-service';
import { UserService } from '../services/user-service';

// Assuming GameState and LobbyEvent are defined in ../types (This file seems missing)
// import { GameState, LobbyEvent } from '../types';

// Mocking GameState and LobbyEvent for now
interface GameState {
  lobby: Lobby | null;
  players: ChatParticipant[];
}

interface LobbyEvent {
  type: string;
  payload: any;
}

// Assuming WebSocketMessage is defined in ../shared/api/websocket
import { WebSocketMessage } from '../../../src/shared/api/websocket';

// Mocking LobbyValidation for now
interface LobbyValidation {
  validateJoinRequest: (data: any) => boolean;
}

export class GameSession {
  state: DurableObjectState;
  lobby: Lobby | null = null;
  players: Map<string, { webSocket: WebSocket; participant: ChatParticipant }> = new Map();
  lobbyService: LobbyService;
  messageService: MessageService;
  userService: UserService;

  constructor(state: DurableObjectState, env: Env) {
    this.state = state;
    // Instantiate services with the database connection
    // Assuming services are initialized directly with env properties or singletons
    this.lobbyService = new LobbyService(); // Constructor may not need DB if it's globally available or injected differently
    this.messageService = new MessageService();
    // UserService.getUser is static, so instantiation is not strictly needed here for that method.
    // However, if other instance methods were to be used, this would be necessary.
    this.userService = new UserService();

    this.state.blockConcurrencyWhile(async () => {
      // Use the static method or ensure getLobby is an instance method correctly called
      // Assuming getLobby is an instance method of LobbyService that accesses DB from env or global context
      // If LobbyService constructor does not take DB, it might access it differently.
      // For now, we assume it can be called without arguments if it gets DB from elsewhere.
      const lobbyData = await LobbyService.getLobby(state.id.toString());
      
      if (lobbyData) {
        // Assign lobbyData to this.lobby. Cast to LobbyWithPlayers to ensure players property is available.
        this.lobby = lobbyData as LobbyWithPlayers;
      } else {
        throw new Error(`Lobby with ID ${state.id.toString()} not found.`);
      }
    });
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const method = request.method;

    if (url.pathname === '/ws') {
      if (request.headers.get('upgrade') === 'websocket') {
        const [client, server] = Object.values(new WebSocketPair()) as [WebSocket, WebSocket];
        const lobby_id = this.lobby?.lobby_id; // Use lobby_id for consistency with backend types
        if (!lobby_id) {
          server.close(1011, 'Lobby ID not available');
          return new Response(null, { status: 500 });
        }

        const userId = url.searchParams.get('userId');
        const authHeader = request.headers.get('Authorization');
        // Ensure authHeader is not undefined before splitting
        const accessTokenArray = authHeader ? authHeader.split(' ') : undefined;

        if (!userId || !accessTokenArray || accessTokenArray.length === 0) {
          server.close(1008, 'Invalid connection request');
          return new Response('Unauthorized', { status: 401 });
        }
        // Assuming accessTokenArray is the token if it exists and has length > 1
        // const accessToken = accessTokenArray; // Not directly used here, but good for context
 
        await this.addPlayer(lobby_id, userId, server, accessTokenArray); // Pass the array

        return new Response(null, { status: 101 });
      }
      return new Response('Expected WebSocket upgrade', { status: 400 });
    }

    switch (`${method} ${url.pathname}`) {
      case 'POST /join':
        return this.handleJoin(request);
      case 'POST /leave':
        return this.handleLeave(request);
      case 'POST /play':
        return this.handlePlay(request);
      case 'POST /draw':
        return this.handleDraw(request);
      case 'GET /state':
        return this.handleGetState(request);
      default:
        return new Response('Not Found', { status: 404 });
    }
  }

  private async addPlayer(lobby_id: string, userId: string, webSocket: WebSocket, accessToken: string[]): Promise<void> {
    await this.state.storage.transaction(async () => {
      if (!this.lobby) throw new Error('Lobby not initialized.');

      if (this.players.has(userId) || this.players.size >= (this.lobby.capacity || 4)) { // Use lobby.capacity or default
        webSocket.close(1008, 'Lobby full or player already in lobby.');
        return;
      }

      const user = await UserService.getUser(userId);
      if (!user) {
        webSocket.close(1008, 'User not found.');
        return;
      }

      const participant: ChatParticipant = {
        userId: userId,
        displayName: user.display_name, // Using display_name directly
        avatarUrl: user.avatar_id, // Use avatar_id from UserProfile
        joinedAt: now.toISOString(), // Ensure joinedAt is a string representation of the current time
      };

      // Create a LobbyPlayer object to store in lobby.players array
      const lobbyPlayer: LobbyPlayer = {
        user_id: userId,
        display_name: user.display_name,
        avatar_id: user.avatar_id,
        is_ready: false, // Default to not ready
        joined_at: now.toISOString(), // Use the declared 'now' variable, converted to string
      };
      
      // Ensure lobby is treated as LobbyWithPlayers before pushing to players array
      if (!(this.lobby as LobbyWithPlayers).players) {
        (this.lobby as LobbyWithPlayers).players = [];
      }
      (this.lobby as LobbyWithPlayers).players.push(lobbyPlayer);
      
      // Store participant for WebSocket communication
      this.players.set(userId, { webSocket, participant: participant });
      this.lobby.current_players = this.players.size;
  
      // Update the lobby in storage using lobby_id and ensure players property is accessed correctly
      await lobbyStorage.update(this.lobby.lobby_id, { // Use lobby_id
        players: (this.lobby as LobbyWithPlayers).players,
        current_players: this.lobby.current_players,
        updated_at: new Date().toISOString(),
      });
  
      this.sendStateToPlayer(userId, webSocket);
  
      this.broadcast({
        type: 'playerJoined', // Use the specific type for player joining
        payload: {
          userId: userId,
          displayName: participant.displayName,
          avatarUrl: participant.avatarUrl,
        },
        lobbyId: lobby_id, // Pass lobbyId
        userId: userId, // Pass userId
      });
  
      // Use LobbyStatus enum from backend types for comparison
      if ((this.lobby as LobbyWithPlayers).players.length >= (this.lobby.capacity || 4) && this.lobby.status === LobbyStatus.WAITING) {
        this.startGame();
      }
    });
  }

  private async removePlayer(userId: string): Promise<void> {
    await this.state.storage.transaction(async () => {
      if (!this.lobby || !this.players.has(userId)) return;

      const player = this.players.get(userId);
      if (player) {
        player.webSocket.close(1000, 'Player left');
        this.players.delete(userId);
        // Filter the players array correctly. It expects LobbyPlayer objects.
        (this.lobby as LobbyWithPlayers).players = (this.lobby as LobbyWithPlayers).players.filter(lobbyPlayer => lobbyPlayer.user_id !== userId);
        this.lobby.current_players = this.players.size;

       // Update the lobby in storage after removing the player.
       await lobbyStorage.update(this.lobby.lobby_id, { // Use lobby_id
         players: (this.lobby as LobbyWithPlayers).players,
         current_players: this.lobby.current_players,
         updated_at: new Date().toISOString(),
       });

        this.broadcast({
          // Use the newly defined 'playerLeft' type for broadcasting player leave events
          type: 'playerLeft', // Use the specific type for player leaving
          payload: {
            userId: userId,
          },
          lobbyId: this.lobby.lobby_id, // Use lobby_id
          userId: userId, // Include userId for context if needed by the receiver
        });

        if (this.players.size === 0) {
          // Consider deleting the DO if the lobby is closed and empty
        } else if (this.lobby.status === LobbyStatus.IN_GAME) {
          // Handle game state if a player leaves mid-game
        }
      }
    });
  }

  private broadcast(message: WebSocketMessage): void {
    this.players.forEach(async ({ webSocket }, playerUserId) => { // Added async to handle await in removePlayer
      try {
        webSocket.send(JSON.stringify(message));
      } catch (error) {
        console.error(`Failed to send message to player ${playerUserId}:`, error);
        await this.removePlayer(playerUserId); // Await removePlayer
      }
    });
  }

  private sendStateToPlayer(userId: string, webSocket: WebSocket): void {
    if (!this.lobby) return;

    const playerState: GameState = {
      lobby: this.lobby,
      players: Array.from(this.players.values()).map(p => p.participant),
    };

    webSocket.send(JSON.stringify({
      type: 'game_state',
      payload: playerState,
      lobbyId: this.lobby.lobby_id, // Use lobby_id
      userId: userId,
    }));
  }

  private startGame(): void {
    // Use LobbyStatus enum from backend types for comparison
    if (!this.lobby || this.lobby.status !== LobbyStatus.WAITING) return;

    this.lobby.status = LobbyStatus.IN_GAME;
    this.broadcast({
      type: 'gameUpdate', // Renamed from 'game_state' to 'gameUpdate' to match WebSocketMessage type
      payload: {
        lobby: this.lobby,
        players: Array.from(this.players.values()).map(p => p.participant),
      },
      lobbyId: this.lobby.lobby_id, // Use lobby_id
    });
  }

  // --- REST API Handlers ---

  private async handleJoin(request: Request): Promise<Response> {
    return new Response('Join via WebSocket', { status: 405 });
  }

  private async handleLeave(request: Request): Promise<Response> {
    try {
      const body = await request.json();
      const { userId } = body as { userId: string };

      if (!userId) {
        return new Response('Missing userId', { status: 400 });
      }
 
      await this.removePlayer(userId); // Ensure this is awaited
      return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
 
    } catch (error) {
      console.error('Error handling leave request:', error);
      return new Response('Internal Server Error', { status: 500 });
    }
  }

  private async handlePlay(request: Request): Promise<Response> {
    try {
      const body = await request.json();
      // Explicitly type 'card' and 'targetCardId' if possible, otherwise use 'any' or a generic type.
      const { userId, card, targetCardId } = body as { userId: string; card: any; targetCardId?: string };
 
      if (!userId || !card) {
        return new Response('Missing userId or card', { status: 400 });
      }

      // Placeholder for game logic
      return new Response(JSON.stringify({ success: true, message: 'Card played (logic not implemented)' }), { headers: { 'Content-Type': 'application/json' } });

    } catch (error) {
      console.error('Error handling play request:', error);
      return new Response('Internal Server Error', { status: 500 });
    }
  }

  private async handleDraw(request: Request): Promise<Response> {
    try {
      const body = await request.json();
      const { userId } = body as { userId: string };

      if (!userId) {
        return new Response('Missing userId', { status: 400 });
      }

      // Placeholder for game logic
      return new Response(JSON.stringify({ success: true, message: 'Card drawn (logic not implemented)' }), { headers: { 'Content-Type': 'application/json' } });

    } catch (error) {
      console.error('Error handling draw request:', error);
      return new Response('Internal Server Error', { status: 500 });
    }
  }

  private async handleGetState(request: Request): Promise<Response> {
    if (!this.lobby) {
      return new Response('Lobby not initialized', { status: 500 });
    }
    const playerList = Array.from(this.players.values()).map(p => p.participant);
    const gameState: GameState = {
      lobby: this.lobby,
      players: playerList,
    };
    return new Response(JSON.stringify(gameState), { headers: { 'Content-Type': 'application/json' } });
  }
}

export interface Env {
  DB: D1Database;
  GAME_SESSIONS: DurableObjectNamespace;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const lobbyName = new URL(request.url).pathname.split('/').pop() || nanoid();
    const namespaceId = env.GAME_SESSIONS.idFromName(lobbyName);
    const lobbyDO = env.GAME_SESSIONS.get(namespaceId);
    return lobbyDO.fetch(request);
  }
};