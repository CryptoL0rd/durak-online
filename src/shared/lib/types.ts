// Common TypeScript types and interfaces

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  createdAt: Date;
  isOnline: boolean;
}

export interface GameRoom {
  id: string;
  name: string;
  hostId: string;
  players: Player[];
  maxPlayers: number;
  isPrivate: boolean;
  gameStatus: GameStatus;
  createdAt: Date;
}

export interface Player {
  id: string;
  userId: string;
  username: string;
  avatar?: string;
  isReady: boolean;
  isHost: boolean;
  position: number;
}

export interface Card {
  suit: CardSuit;
  rank: CardRank;
  id: string;
}

// GameState and GamePlayer are now defined in shared/api/schema.ts

export type CardSuit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export type CardRank = '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export type GameStatus = 'waiting' | 'starting' | 'in_progress' | 'finished';

export type GamePhase = 'dealing' | 'attacking' | 'defending' | 'finished';

export interface GameMove {
  playerId: string;
  type: 'attack' | 'defend' | 'pass' | 'take';
  card?: Card;
  targetCard?: Card; // For defending moves
  timestamp: Date;
}

// API response types are now defined in shared/api/schema.ts

export interface SocketMessage<T = any> {
  type: string;
  payload: T;
  timestamp: Date;
  userId?: string;
}

export interface ErrorResponse {
  message: string;
  code: string;
  details?: Record<string, unknown>;
}

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequireAtLeastOne<T> = {
  [K in keyof T]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<keyof T, K>>>;
}[keyof T];

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};