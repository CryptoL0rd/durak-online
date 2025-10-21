// --- End of inlined types ---
// Mock WebSocketService and its methods
class MockWebSocketService {
    send(message) {
        console.log(`MockWebSocketService sending: ${message}`);
    }
    close(code, reason) {
        console.log(`MockWebSocketService closing: ${code}, ${reason}`);
    }
    addEventListener(type, listener) {
        console.log(`MockWebSocketService adding event listener for: ${type}`);
    }
    removeEventListener(type, listener) {
        console.log(`MockWebSocketService removing event listener for: ${type}`);
    }
}
// Mock lobbyService
const mockLobbyService = {
// Mock methods as needed
};
// Inline lobbyUtils for now
const lobbyUtils = {
    isLobbyJoinable: (lobby) => {
        // Ensure status comparison uses the correct casing from LobbyStatus
        // Also, add checks for optional properties
        return (lobby.status === 'waiting' &&
            lobby.current_players !== undefined &&
            lobby.capacity !== undefined &&
            lobby.current_players < lobby.capacity);
    },
    getJoinButtonText: (lobby) => {
        // Add checks for optional properties
        if (lobby.current_players !== undefined &&
            lobby.capacity !== undefined &&
            lobby.current_players >= lobby.capacity) {
            return 'Full';
        }
        return 'Join Lobby';
    },
    getCapacityPercentage: (lobby) => {
        // Ensure capacity and current_players are not undefined or zero before dividing
        if (lobby.capacity === undefined ||
            lobby.current_players === undefined ||
            lobby.capacity === 0) {
            return 0;
        }
        return Math.round((lobby.current_players / lobby.capacity) * 100);
    },
    isAlmostFull: (lobby) => {
        return lobbyUtils.getCapacityPercentage(lobby) >= 80;
    }
};
// --- End of mock utility functions ---
export class GameSession {
    constructor(state, env) {
        this.lobbyId = null;
        this.webSocketService = null; // Use a mock or actual service
        this.players = new Map(); // Map to store player WebSockets
        this.state = state;
        this.env = env;
    }
    async fetch(request) {
        const url = new URL(request.url);
        const userId = url.searchParams.get('userId'); // Example: get userId from query params
        if (!userId) {
            return new Response('User ID is required', { status: 400 });
        }
        // Check if the request is for a WebSocket upgrade
        if (url.pathname === '/websocket') {
            if (request.headers.get('upgrade') === 'websocket') {
                const [client, server] = Object.values(new WebSocketPair()); // Correctly use WebSocketPair
                // Associate the WebSocket with the user ID and store it
                this.players.set(userId, server);
                server.accept(); // Accept the WebSocket connection
                // Pass the actual WebSocket server to the handler
                this.handleWebSocket(server, this.lobbyId, userId);
                return new Response(null, {
                    status: 101, // Switching Protocols
                    webSocket: client, // Use 'client' for the outgoing WebSocket
                });
            }
            return new Response('WebSocket expected', { status: 406 });
        }
        // Handle other HTTP requests here if needed
        return new Response('Game Session Endpoint', { status: 200 });
    }
    async handleWebSocket(websocket, lobbyId, userId) {
        // Initialize WebSocketService or use a passed instance
        this.webSocketService = new MockWebSocketService(); // Replace with actual service initialization
        websocket.addEventListener('message', async (event) => {
            try {
                const message = JSON.parse(event.data);
                // Process incoming messages
                console.log(`Received message from ${userId} in lobby ${lobbyId}:`, message);
                // Example: broadcasting a message to all players in the lobby
                this.broadcast(JSON.stringify({ sender: userId, ...message }), lobbyId);
            }
            catch (error) {
                console.error('Error processing WebSocket message:', error);
                websocket.send(JSON.stringify({ error: 'Invalid message format' }));
            }
        });
        websocket.addEventListener('close', (event) => {
            console.log(`WebSocket closed for user ${userId} in lobby ${lobbyId} with code: ${event.code}`);
            this.players.delete(userId);
            // Handle player leaving lobby logic
        });
        websocket.addEventListener('error', (event) => {
            console.error(`WebSocket error for user ${userId} in lobby ${lobbyId}:`, event);
            this.players.delete(userId);
            // Handle WebSocket errors
        });
        // Send a welcome message or initial lobby state
        websocket.send(JSON.stringify({ message: `Welcome to lobby ${lobbyId}, ${userId}!` }));
    }
    // Method to broadcast messages to all players in the lobby
    broadcast(message, lobbyId) {
        console.log(`Broadcasting to lobby ${lobbyId}: ${message}`);
        this.players.forEach((ws, playerId) => {
            // In a real scenario, you might check if the player is still connected
            ws.send(message);
        });
    }
}
