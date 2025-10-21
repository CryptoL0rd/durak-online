// Game entity
export interface Game {
  id: string;
  status: 'waiting' | 'in_progress' | 'finished';
  players: string[];
  currentPlayer: string;
  createdAt: Date;
}