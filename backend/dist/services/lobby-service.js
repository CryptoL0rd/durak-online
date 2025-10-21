/**
 * Lobby service for managing game lobbies
 * Handles lobby creation, joining, and management
 */
import { v4 as uuidv4 } from 'uuid';
import { lobbyStorage } from './storage.js';
import { LobbyStatus } from '../types/index.js';
export class LobbyService {
    /**
     * Create a new lobby
     */
    static async createLobby(payload, createdBy) {
        const lobbyId = uuidv4();
        const now = new Date().toISOString();
        // Hash password if provided (for MVP, we'll just store it as-is)
        const hashedPassword = payload.password;
        const lobby = {
            lobby_id: lobbyId,
            name: payload.name,
            password: hashedPassword,
            capacity: payload.capacity,
            status: LobbyStatus.WAITING,
            current_players: 0,
            created_at: now,
            updated_at: now,
            created_by: createdBy,
            game_settings: {
                deck_size: 36,
                attack_limit: 6,
                allow_surrender: true,
                ...payload.game_settings,
            },
        };
        return await lobbyStorage.create(lobby);
    }
    /**
     * Get lobby by ID
     */
    static async getLobby(lobbyId) {
        // First try to find by lobby_id (for Lobby objects)
        const lobby = await lobbyStorage.findByLobbyId(lobbyId);
        if (lobby) {
            return lobby;
        }
        // Fallback to regular id search for compatibility
        return await lobbyStorage.findById(lobbyId);
    }
    /**
     * List all lobbies with optional filtering
     */
    static async listLobbies(filters) {
        let lobbies = await lobbyStorage.findMany();
        if (filters?.status) {
            lobbies = lobbies.filter(lobby => lobby.status === filters.status);
        }
        if (filters?.capacity) {
            lobbies = lobbies.filter(lobby => {
                if (filters.capacity?.min && lobby.capacity < filters.capacity.min)
                    return false;
                if (filters.capacity?.max && lobby.capacity > filters.capacity.max)
                    return false;
                return true;
            });
        }
        return lobbies;
    }
    /**
     * Join a lobby
     */
    static async joinLobby(payload, userId, displayName, avatarId) {
        // First try to find by lobby_id (for Lobby objects)
        const lobby = await lobbyStorage.findByLobbyId(payload.lobby_id);
        if (!lobby) {
            throw new Error('LOBBY_NOT_FOUND');
        }
        // Check password if lobby is private
        if (lobby.password && lobby.password !== payload.password) {
            throw new Error('INCORRECT_PASSWORD');
        }
        // Check if lobby is full
        if (lobby.current_players >= lobby.capacity) {
            throw new Error('LOBBY_FULL');
        }
        // Check if lobby is in a joinable state
        if (lobby.status !== LobbyStatus.WAITING) {
            throw new Error('INVALID_LOBBY_STATUS');
        }
        // Update lobby player count (use the internal id, not lobby_id)
        const updatedLobby = await lobbyStorage.update(lobby.id, {
            current_players: lobby.current_players + 1,
            updated_at: new Date().toISOString(),
        });
        if (!updatedLobby) {
            throw new Error('LOBBY_NOT_FOUND');
        }
        // Create player object
        const player = {
            user_id: userId,
            display_name: displayName,
            avatar_id: avatarId,
            is_ready: false,
            joined_at: new Date().toISOString(),
        };
        return { lobby: updatedLobby, player };
    }
    /**
     * Leave a lobby
     */
    static async leaveLobby(lobbyId, userId) {
        const lobby = await lobbyStorage.findById(lobbyId);
        if (!lobby) {
            throw new Error('LOBBY_NOT_FOUND');
        }
        if (lobby.current_players > 0) {
            const updatedLobby = await lobbyStorage.update(lobbyId, {
                current_players: lobby.current_players - 1,
                updated_at: new Date().toISOString(),
            });
            if (!updatedLobby) {
                throw new Error('LOBBY_NOT_FOUND');
            }
            return updatedLobby;
        }
        return lobby;
    }
    /**
     * Update lobby status
     */
    static async updateLobbyStatus(lobbyId, status) {
        const lobby = await lobbyStorage.findById(lobbyId);
        if (!lobby) {
            throw new Error('LOBBY_NOT_FOUND');
        }
        const updatedLobby = await lobbyStorage.update(lobbyId, {
            status,
            updated_at: new Date().toISOString(),
        });
        if (!updatedLobby) {
            throw new Error('LOBBY_NOT_FOUND');
        }
        return updatedLobby;
    }
    /**
     * Delete a lobby
     */
    static async deleteLobby(lobbyId) {
        return await lobbyStorage.delete(lobbyId);
    }
    /**
     * Search lobbies with advanced filters
     */
    static async searchLobbies(searchQuery) {
        let lobbies = await lobbyStorage.findMany();
        // Filter by status
        if (searchQuery?.status && searchQuery.status.length > 0) {
            lobbies = lobbies.filter(lobby => searchQuery.status.includes(lobby.status));
        }
        // Filter by capacity
        if (searchQuery?.capacity) {
            lobbies = lobbies.filter(lobby => {
                if (searchQuery.capacity?.min && lobby.capacity < searchQuery.capacity.min)
                    return false;
                if (searchQuery.capacity?.max && lobby.capacity > searchQuery.capacity.max)
                    return false;
                return true;
            });
        }
        // Filter by name search
        if (searchQuery?.query) {
            const query = searchQuery.query.toLowerCase();
            lobbies = lobbies.filter(lobby => lobby.name.toLowerCase().includes(query));
        }
        // Sort results
        if (searchQuery?.sortBy) {
            lobbies.sort((a, b) => {
                const aVal = a[searchQuery.sortBy];
                const bVal = b[searchQuery.sortBy];
                let comparison = 0;
                if (aVal < bVal)
                    comparison = -1;
                if (aVal > bVal)
                    comparison = 1;
                return searchQuery.sortOrder === 'desc' ? -comparison : comparison;
            });
        }
        // Apply pagination
        if (searchQuery?.offset) {
            lobbies = lobbies.slice(searchQuery.offset);
        }
        if (searchQuery?.limit) {
            lobbies = lobbies.slice(0, searchQuery.limit);
        }
        return lobbies;
    }
}
