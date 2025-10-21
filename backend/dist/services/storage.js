/**
 * In-memory storage adapter for MVP
 * Provides basic CRUD operations with thread-safe operations
 */
import { v4 as uuidv4 } from 'uuid';
export class InMemoryStorage {
    constructor() {
        this.data = new Map();
        this.locks = new Map();
    }
    async create(data) {
        const id = uuidv4();
        const now = new Date().toISOString();
        const record = {
            ...data,
            id,
            created_at: now,
            updated_at: now,
        };
        this.data.set(id, record);
        return record;
    }
    // Special method for creating users with user_id instead of id
    async createUser(data) {
        const now = new Date().toISOString();
        const id = uuidv4();
        const record = {
            ...data,
            id,
            created_at: now,
            updated_at: now,
        };
        this.data.set(id, record);
        return record;
    }
    async findById(id) {
        return this.data.get(id) || null;
    }
    // Special method for finding users by user_id (since UserProfile uses user_id instead of id)
    async findByUserId(userId) {
        const records = Array.from(this.data.values());
        return records.find(record => record.user_id === userId) || null;
    }
    // Special method for finding lobbies by lobby_id (since Lobby uses lobby_id instead of id)
    async findByLobbyId(lobbyId) {
        const records = Array.from(this.data.values());
        return records.find(record => record.lobby_id === lobbyId) || null;
    }
    async findMany(filters) {
        const records = Array.from(this.data.values());
        if (!filters) {
            return records;
        }
        return records.filter(record => {
            return Object.entries(filters).every(([key, value]) => {
                if (value === undefined || value === null)
                    return true;
                return record[key] === value;
            });
        });
    }
    async update(id, data) {
        const existing = this.data.get(id);
        if (!existing)
            return null;
        const updated = {
            ...existing,
            ...data,
            id,
            updated_at: new Date().toISOString(),
        };
        this.data.set(id, updated);
        return updated;
    }
    async delete(id) {
        return this.data.delete(id);
    }
    async count(filters) {
        if (!filters) {
            return this.data.size;
        }
        const records = await this.findMany(filters);
        return records.length;
    }
    async findOne(filters) {
        const records = await this.findMany(filters);
        return records.length > 0 ? records[0] : null;
    }
    async exists(id) {
        return this.data.has(id);
    }
    // Clear all data (useful for testing)
    async clear() {
        this.data.clear();
    }
    // Get all records (for debugging)
    async getAll() {
        return Array.from(this.data.values());
    }
    // Atomic operations with basic locking mechanism
    async withLock(key, operation) {
        while (this.locks.get(key)) {
            await new Promise(resolve => setTimeout(resolve, 1));
        }
        this.locks.set(key, true);
        try {
            return await operation();
        }
        finally {
            this.locks.delete(key);
        }
    }
}
// Singleton instances for different entity types
export const lobbyStorage = new InMemoryStorage();
export const userStorage = new InMemoryStorage();
export const messageStorage = new InMemoryStorage();
export const sessionStorage = new InMemoryStorage();
