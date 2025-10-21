import { Lobby } from '../../entities/lobby/lib/types'; // Assuming Lobby type is here

// Function to generate a shareable lobby link
export function generateShareableLobbyUrl(lobbyId: string, baseUrl: string): string {
  // Basic validation for lobbyId
  if (!lobbyId || typeof lobbyId !== 'string') {
    throw new Error('Invalid lobby ID provided.');
  }
  // Basic validation for baseUrl
  if (!baseUrl || typeof baseUrl !== 'string') {
    throw new Error('Invalid base URL provided.');
  }

  // Construct the shareable URL. Adjust the path '/lobby/' as needed for your application's routing.
  const shareableUrl = `${baseUrl.replace(/\/$/, '')}/lobby/${lobbyId}`;
  return shareableUrl;
}

// Function to potentially validate a lobby link format and extract lobby ID
// This would be more fleshed out in a dedicated validation service (T094)
export function extractLobbyIdFromUrl(url: string, baseUrl: string): string | null {
  if (!url || typeof url !== 'string' || !baseUrl || typeof baseUrl !== 'string') {
    return null;
  }

  const expectedPrefix = `${baseUrl.replace(/\/$/, '')}/lobby/`;
  if (url.startsWith(expectedPrefix)) {
    return url.substring(expectedPrefix.length);
  }
  return null;
}