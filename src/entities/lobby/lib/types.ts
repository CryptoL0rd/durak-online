// Placeholder for lobby types
export enum LobbyStatus {
  WAITING = 'WAITING',
  IN_GAME = 'IN_GAME',
  FINISHED = 'FINISHED',
  CLOSED = 'CLOSED',
}

export type LobbyId = string;

export interface Player {
  id: string;
  username: string;
  avatarUrl?: string; // Added avatarUrl for consistency with UserProfile
  // Add other player properties as needed, e.g., score, status in game
}

export interface LobbyListItem {
  lobby_id: LobbyId; // Corrected from lobbyId
  name: string;
  is_private: boolean;
  capacity: number;
  current_players: number;
  created_by: string;
  ruleSet: string;
  status: LobbyStatus;
}

export interface GameSettings {
  ruleSet: string;
  maxPlayers: number;
}

export interface Lobby extends LobbyListItem {
  players: Player[]; // Array of Player objects currently in the lobby
  createdAt: string;
  updatedAt: string;
  password?: string;
  gameSettings?: GameSettings;
}

// Export LobbyWithPlayers
export interface LobbyWithPlayers extends Lobby {
  // Add any additional properties specific to LobbyWithPlayers if they exist
}

export interface CreateLobbyPayload {
  name: string;
  is_private: boolean;
  capacity: number;
  created_by: string;
  game_settings: GameSettings;
  password?: string;
}

export interface JoinLobbyResponse {
  success: boolean;
  message?: string;
  lobby?: Lobby;
  player?: Player;
}

export interface LobbyError {
  message: string;
}

export type LobbyPlayer = Player;

export interface CreateLobbyResponse {
  lobby: Lobby;
}

export interface LobbyFormData {
  name: string;
  is_private: boolean;
  capacity: number;
  ruleSet: string;
  password?: string;
  confirmPassword?: string;
}