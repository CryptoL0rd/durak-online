import { Lobby, LobbyListItem } from '../../entities/lobby/lib/types';

/**
 * Attempts to recover a Lobby object from potentially corrupted data.
 * @param data - The raw data that may represent a Lobby.
 * @returns A recovered Lobby object or null if recovery is not possible.
 */
export function recoverLobbyData(data: unknown): Lobby | null {
  if (typeof data !== 'object' || data === null) {
    console.error('Data recovery failed: Input is not an object.');
    return null;
  }

  try {
    // Basic validation checks - expand as needed for specific lobby properties
    if (
      typeof (data as any).id !== 'string' ||
      typeof (data as any).status !== 'string' ||
      typeof (data as any).capacity !== 'number' ||
      typeof (data as any).current_players !== 'object' ||
      !Array.isArray((data as any).current_players)
    ) {
      console.error('Data recovery failed: Missing or invalid critical lobby properties.');
      return null;
    }

    // If basic checks pass, cast and return
    // More robust validation might involve schema validation libraries
    return data as Lobby;
  } catch (error) {
    console.error('An unexpected error occurred during lobby data recovery:', error);
    return null;
  }
}

/**
 * Attempts to recover a LobbyListItem object from potentially corrupted data.
 * @param data - The raw data that may represent a LobbyListItem.
 * @returns A recovered LobbyListItem object or null if recovery is not possible.
 */
export function recoverLobbyListItemData(data: unknown): LobbyListItem | null {
  if (typeof data !== 'object' || data === null) {
    console.error('Data recovery failed: Input is not an object for LobbyListItem.');
    return null;
  }

  try {
    // Basic validation checks for LobbyListItem properties
    if (
      typeof (data as any).id !== 'string' ||
      typeof (data as any).name !== 'string' ||
      typeof (data as any).current_players_count !== 'number' ||
      typeof (data as any).capacity !== 'number'
    ) {
      console.error('Data recovery failed: Missing or invalid critical LobbyListItem properties.');
      return null;
    }

    return data as LobbyListItem;
  } catch (error) {
    console.error('An unexpected error occurred during LobbyListItem data recovery:', error);
    return null;
  }
}

// Add more recovery functions for other data structures as needed