// Placeholder for types that were not found.
// These will need to be properly defined based on the project's requirements.

// Mocking types that were imported by backend/src/durable-objects/game-session.ts
export interface GameState {
  lobby: any; // Replace with actual Lobby type
  players: any[]; // Replace with actual player types
}

export interface LobbyEvent {
  type: string;
  payload: any;
}

// Mocking types that were imported by backend/src/middleware/validation.ts
export interface ApiResponse {
  success: boolean;
  error?: {
    code: string;
    message: string;
  };
  data?: any;
  timestamp: string;
}