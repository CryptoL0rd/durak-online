// Service to validate lobby link format and extract lobby ID

// This function assumes a base URL is provided for context.
// It validates if the given URL conforms to the expected format,
// for example: 'http://localhost:3000/lobby/:lobbyId'
export function isValidLobbyUrl(url: string, baseUrl: string): boolean {
  if (!url || typeof url !== 'string' || !baseUrl || typeof baseUrl !== 'string') {
    return false;
  }

  const expectedPrefix = `${baseUrl.replace(/\/$/, '')}/lobby/`;
  return url.startsWith(expectedPrefix) && url.length > expectedPrefix.length;
}

// Extracts the lobby ID from a validated lobby URL.
// Returns null if the URL is not a valid lobby URL or doesn't contain an ID.
export function extractLobbyIdFromUrl(url: string, baseUrl: string): string | null {
  if (!isValidLobbyUrl(url, baseUrl)) {
    return null;
  }

  const expectedPrefix = `${baseUrl.replace(/\/$/, '')}/lobby/`;
  return url.substring(expectedPrefix.length);
}