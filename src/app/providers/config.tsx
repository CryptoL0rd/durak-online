import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
// Corrected import paths for entities
import { UserProfile } from '../entities/user-profile/lib/types';
import { LobbyListItem, LobbyId, LobbyStatus } from '../entities/lobby/lib/types';
import { ChatMessage } from '../entities/chat/lib/types';
// Corrected import path for webSocketService
import { webSocketService, WebSocketEventHandlers } from '../shared/api/websocket';
// Corrected import paths for API client and related utilities
import { apiClient, configureApiClient, ApiClientError } from '../shared/api/apiClient';
// Corrected import path for analytics
import { configureAnalytics } from '../shared/lib/analytics';
// Corrected import path for logger
import { logError } from '../shared/lib/logger';
// Corrected import path for utils
import { getLocalStorage } from '../shared/lib/utils';
// Assuming apiService is correctly defined and exported from its path
import { apiService } from '../services/apiService';
// Corrected import path for App component
import App from './App';
// Corrected import paths for pages
import HomePage from '../pages/home';
import CreateLobbyPage from '../pages/create-lobby';
import LobbyDiscoveryPage from '../pages/lobby-discovery';
import ProfileSettingsPage from '../pages/profile-settings';

// Lazy load pages
const GamePage = lazy(() => import('../pages/game'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
    mutations: {
      onError: (error: Error) => { // Ensured error is typed as Error
        logError(error);
      },
    },
  },
});

// Define initial mock data structures to satisfy type checks
const mockUserProfile: UserProfile = { id: '', username: '', avatarUrl: '' };
const mockLobbyListItem: LobbyListItem = { name: '', status: LobbyStatus.WAITING, createdAt: '' };
const mockChatMessage: ChatMessage = { id: '', lobbyId: '', sender: mockUserProfile, message: '', createdAt: '', };

const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    configureAnalytics({ trackingId: 'YOUR_TRACKING_ID' });

    const storedToken = getLocalStorage<string>('authToken');
    if (storedToken) {
      configureApiClient({ headers: { Authorization: `Bearer ${storedToken}` } });
      webSocketService.connect('ws://localhost:8080', [storedToken]);
    }

    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args);
        if (!response.ok) {
          let errorData: any = {};
          try {
            errorData = await response.json();
          } catch (e) {
            console.error("Failed to parse error response JSON:", e);
          }
          throw new ApiClientError(`API Error: ${response.status} ${response.statusText} - ${errorData.error || ''}`);
        }
        return response;
      } catch (error) {
        if (error instanceof ApiClientError) {
          logError(error);
        } else {
          logError(new Error(`Network or fetch error: ${(error as Error).message}`));
        }
        throw error;
      }
    };

    return () => {
      webSocketService.disconnect();
      window.fetch = originalFetch;
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {children}
        <Suspense fallback={<div>Loading...</div>}>
          <Routes>
            <Route path="/" element={<App />}>
              <Route index element={<HomePage />} />
              <Route path="/create-lobby" element={<CreateLobbyPage />} />
              <Route path="/lobbies" element={<LobbyDiscoveryPage />} />
              <Route path="/profile" element={<ProfileSettingsPage />} />
              <Route path="/game/:lobbyId" element={<GamePage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};

export default Providers;
