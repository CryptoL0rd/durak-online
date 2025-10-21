// Business entities exports
// Note: Individual entity files will be created as needed
// export * from './game';
// export * from './player';
// export * from './card';

// Domain-specific base types and interfaces
// (Note: BaseEntity, GameSettings, LobbyStatus are defined in shared/api/schema.ts)

// Status enums
import type { GameStatus, Optional, RequireAtLeastOne } from '../shared/lib/types';

// Re-export for convenience
export type { GameStatus, Optional, RequireAtLeastOne };

// Common domain types
export interface TimestampedEntity {
  created_at: string;
  updated_at: string;
}

export interface SoftDeletableEntity {
  deleted_at?: string;
  is_deleted: boolean;
}

export interface PlayerStats {
  games_played: number;
  games_won: number;
  win_rate: number;
  average_game_duration: number;
  last_played?: string;
}

// Note: GameStatus, Optional, RequireAtLeastOne are defined in shared/lib/types.ts

// Enhanced entity interfaces that extend the base schema
export interface EnhancedGame {
  id: string;
  status: GameStatus;
  players: string[];
  current_player?: string;
  settings: import('../shared/api/schema').GameSettings;
  created_at: string;
  updated_at: string;
  started_at?: string;
  ended_at?: string;
  winner_id?: string;
}

export interface EnhancedPlayer {
  id: string;
  username: string;
  display_name?: string;
  avatar_id?: string;
  is_online: boolean;
  stats: PlayerStats;
  created_at: string;
  last_seen: string;
}

export interface EnhancedCard {
  id: string;
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  rank: '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';
  value: number;
  is_trump?: boolean;
}