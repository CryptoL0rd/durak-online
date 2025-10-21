/**
 * In-memory storage adapter for MVP
 * Provides basic CRUD operations with thread-safe operations
 */

import { v4 as uuidv4 } from 'uuid';
import type { StorageAdapter } from '../types/index.js';

export class InMemoryStorage<T extends { id?: string; created_at?: string; updated_at?: string }> implements StorageAdapter<T> {
  private data: Map<string, T> = new Map();
  private locks: Map<string, boolean> = new Map();

  async create(data: Omit<T, 'id' | 'created_at' | 'updated_at'>): Promise<T> {
    const id = uuidv4();
    const now = new Date().toISOString();

    const record = {
      ...data,
      id,
      created_at: now,
      updated_at: now,
    } as T;

    this.data.set(id, record);
    return record;
  }

  // Special method for creating users with user_id instead of id
  async createUser(data: Omit<T, 'id' | 'user_id' | 'created_at' | 'updated_at'> & { user_id: string }): Promise<T> {
    const now = new Date().toISOString();
    const id = uuidv4();

    const record = {
      ...data,
      id,
      created_at: now,
      updated_at: now,
    } as unknown as T;

    this.data.set(id, record);
    return record;
  }

  async findById(id: string): Promise<T | null> {
    return this.data.get(id) || null;
  }

  // Special method for finding users by user_id (since UserProfile uses user_id instead of id)
  async findByUserId(userId: string): Promise<T | null> {
    const records = Array.from(this.data.values());
    return records.find(record => (record as any).user_id === userId) || null;
  }

  // Special method for finding lobbies by lobby_id (since Lobby uses lobby_id instead of id)
  async findByLobbyId(lobbyId: string): Promise<T | null> {
    const records = Array.from(this.data.values());
    return records.find(record => (record as any).lobby_id === lobbyId) || null;
  }

  async findMany(filters?: Partial<T>): Promise<T[]> {
    const records = Array.from(this.data.values());

    if (!filters) {
      return records;
    }

    return records.filter(record => {
      return Object.entries(filters).every(([key, value]) => {
        if (value === undefined || value === null) return true;
        return record[key as keyof T] === value;
      });
    });
  }

  async update(id: string, data: Partial<T>): Promise<T | null> {
    const existing = this.data.get(id);
    if (!existing) return null;

    const updated = {
      ...existing,
      ...data,
      id,
      updated_at: new Date().toISOString(),
    } as T;

    this.data.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.data.delete(id);
  }

  async count(filters?: Partial<T>): Promise<number> {
    if (!filters) {
      return this.data.size;
    }

    const records = await this.findMany(filters);
    return records.length;
  }

  async findOne(filters: Partial<T>): Promise<T | null> {
    const records = await this.findMany(filters);
    return records.length > 0 ? records[0] : null;
  }

  async exists(id: string): Promise<boolean> {
    return this.data.has(id);
  }

  // Clear all data (useful for testing)
  async clear(): Promise<void> {
    this.data.clear();
  }

  // Get all records (for debugging)
  async getAll(): Promise<T[]> {
    return Array.from(this.data.values());
  }

  // Atomic operations with basic locking mechanism
  async withLock<K>(key: string, operation: () => Promise<K>): Promise<K> {
    while (this.locks.get(key)) {
      await new Promise(resolve => setTimeout(resolve, 1));
    }

    this.locks.set(key, true);
    try {
      return await operation();
    } finally {
      this.locks.delete(key);
    }
  }
}

// Singleton instances for different entity types
export const lobbyStorage = new InMemoryStorage<any>();
export const userStorage = new InMemoryStorage<any>();
export const messageStorage = new InMemoryStorage<any>();
export const sessionStorage = new InMemoryStorage<any>();