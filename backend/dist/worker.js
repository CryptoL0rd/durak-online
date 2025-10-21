/**
 * Main Cloudflare Worker file for Durak Online backend.
 * Handles incoming requests, including WebSocket upgrades, and routes them to Durable Objects.
 */
// Import JWT verification utility
import { verifyJwt } from './services/jwt-utils'; // The actual token verification logic is here
export default {
    /**
     * The fetch handler is the entry point for all requests to the Worker.
     * It handles both HTTP requests and WebSocket upgrades.
     * @param request - The incoming request object.
     * @param env - The environment bindings (Durable Objects, variables, etc.).
     * @param ctx - The execution context.
     * @returns A Promise resolving to a Response object.
     */
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const pathname = url.pathname;
        // Handle WebSocket upgrade requests
        // Cloudflare Workers automatically recognize and handle WebSocket upgrade requests
        // when the Response object has a `webSocket` property set.
        if (pathname === '/websocket') {
            const lobbyId = url.searchParams.get('lobbyId');
            const token = request.headers.get('Authorization')?.replace('Bearer ', '');
            if (!lobbyId) {
                return new Response('Lobby ID is required for WebSocket connection', { status: 400 });
            }
            if (!token) {
                return new Response('Authorization token is required', { status: 401 });
            }
            // Verify the token
            const userId = await verifyJwt(token); // Use verifyJwt from jwt-utils
            if (!userId) {
                return new Response('Invalid or expired token', { status: 401 });
            }
            // Generate a unique ID for the Durable Object instance based on the lobbyId.
            // This ensures that all connections for the same lobby are routed to the same DO instance.
            const lobbyDOId = GAME_SESSIONS.idFromName(lobbyId);
            // Get a stub to the Durable Object instance.
            const gameSessionStub = GAME_SESSIONS.get(lobbyDOId);
            // Forward the WebSocket upgrade request to the Durable Object, including the userId.
            // We'll need to modify the GameSession's fetch method to accept and use this userId.
            // For now, we'll append it as a search param, though a better approach might be to modify the request itself.
            const newUrl = new URL(request.url);
            newUrl.searchParams.set('userId', userId);
            const authenticatedRequest = new Request(newUrl.toString(), request);
            return gameSessionStub.fetch(authenticatedRequest);
        }
        // Handle other HTTP requests (e.g., API endpoints, game state retrieval)
        // For now, we'll return a simple message for any other routes.
        // In a full implementation, you would route these to your API handlers.
        return new Response('Durak Online Worker is running!', {
            headers: { 'Content-Type': 'text/plain' },
        });
    },
};
