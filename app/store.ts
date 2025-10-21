// Placeholder for Zustand store
import { create } from 'zustand';

interface User {
  user_id: string;
  username: string;
  email: string;
  // other user properties
}

interface AppState {
  user: User | null;
  setUser: (user: User | null) => void;
}

export const useZustandStore = create<AppState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));