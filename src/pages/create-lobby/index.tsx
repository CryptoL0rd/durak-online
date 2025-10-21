/**
 * Create Lobby Page
 * Main page for creating new Durak game lobbies
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CardContainer } from '../../shared/ui';
import { CreateLobbyForm } from '../../features/lobby-creation/ui/create-lobby-form';
import { Lobby } from '../../entities/lobby/lib/types';

interface CreateLobbyPageProps {
  className?: string;
}

export function CreateLobbyPage({ className = '' }: CreateLobbyPageProps) {
  const navigate = useNavigate();

  // Handle successful lobby creation
  const handleLobbyCreated = (lobby: Lobby) => {
    console.log('Lobby created successfully:', lobby);
    // Navigate to the lobby page or dashboard
    // For now, we'll just navigate to home
    navigate('/');
  };

  // Handle lobby creation errors
  const handleError = (error: string) => {
    console.error('Lobby creation error:', error);
    // Error is already handled in the form component
    // You could add additional error handling here if needed
  };

  return (
    <div className={`create-lobby-page ${className}`}>
      <div className="create-lobby-page__container">
        {/* Header */}
        <div className="create-lobby-page__header">
          <h1 className="create-lobby-page__title">Create New Lobby</h1>
          <p className="create-lobby-page__subtitle">
            Set up your Durak game lobby and invite friends to play
          </p>
        </div>

        {/* Main Content */}
        <div className="create-lobby-page__content">
          <CardContainer className="create-lobby-page__form-card">
            <CreateLobbyForm
              onLobbyCreated={handleLobbyCreated}
              onError={handleError}
            />
          </CardContainer>

          {/* Additional Information */}
          <div className="create-lobby-page__info">
            <CardContainer className="create-lobby-page__info-card">
              <h3 className="create-lobby-page__info-title">Lobby Settings</h3>

              <div className="create-lobby-page__info-item">
                <h4>Player Capacity</h4>
                <p>Choose between 2-6 players. Traditional Durak is best with 2-4 players.</p>
              </div>

              <div className="create-lobby-page__info-item">
                <h4>Private Lobbies</h4>
                <p>Private lobbies require a password and are only visible to players you invite.</p>
              </div>

              <div className="create-lobby-page__info-item">
                <h4>Game Rules</h4>
                <p>Standard Durak rules apply. The lobby will use 36-card deck by default.</p>
              </div>
            </CardContainer>
          </div>
        </div>

        {/* Footer */}
        <div className="create-lobby-page__footer">
          <p className="create-lobby-page__footer-text">
            Ready to play? Create your lobby and start enjoying Durak with friends!
          </p>
        </div>
      </div>
    </div>
  );
}