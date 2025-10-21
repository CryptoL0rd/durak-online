/**
 * Router configuration for the Durak Online application
 * Defines all application routes and their corresponding components
 */

import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { HomePage, CreateLobbyPage, ProfileSettingsPage, LobbyDiscoveryPage } from '../../pages';

// Loading component for Suspense fallback
const PageLoader = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '200px'
  }}>
    <div>Loading...</div>
  </div>
);

/**
 * Main router component that defines all application routes
 */
export function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
      {/* Home/Landing page */}
      <Route path="/" element={<HomePage />} />

      {/* Lobby Creation */}
      <Route
        path="/create-lobby"
        element={<CreateLobbyPage />}
      />

      {/* Lobby Discovery */}
      <Route
        path="/lobbies"
        element={<LobbyDiscoveryPage />}
      />

      {/* Profile Settings */}
      <Route
        path="/profile"
        element={<ProfileSettingsPage />}
      />

      {/* 404 - Not Found */}
      <Route
        path="/404"
        element={
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh',
            padding: '40px 20px',
            textAlign: 'center'
          }}>
            <h1 style={{ fontSize: '4rem', marginBottom: '20px', color: '#6c757d' }}>404</h1>
            <h2 style={{ fontSize: '2rem', marginBottom: '20px', color: '#2d3436' }}>Page Not Found</h2>
            <p style={{ fontSize: '1.1rem', marginBottom: '30px', color: '#636e72', maxWidth: '500px' }}>
              The page you're looking for doesn't exist or has been moved.
            </p>
            <a href="/" style={{
              display: 'inline-block',
              padding: '12px 24px',
              background: '#007bff',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: '500'
            }}>
              Go Home
            </a>
          </div>
        }
      />

      {/* Catch all - redirect to 404 */}
      <Route
        path="*"
        element={<Navigate to="/404" replace />}
      />
      </Routes>
    </Suspense>
  );
}