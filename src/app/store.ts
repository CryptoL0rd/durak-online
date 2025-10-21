import { create } from 'zustand';

interface UserState {
  user: { user_id: string } | null;
}

interface StoreState extends UserState {}

export const useZustandStore = create<StoreState>((set) => ({
  user: { user_id: 'test-user-id' }, // Mock user ID for now, will be replaced by actual auth
  // Add other global states here
}));