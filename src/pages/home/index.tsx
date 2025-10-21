import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../shared/ui/Button';
import './home.css';

/**
 * Home page component - Welcome page with navigation to key features
 */
export const HomePage: React.FC = () => {
  return (
    <div className="home">
      <div className="home__hero">
        <div className="home__hero-content">
          <h1 className="home__title">
            Welcome to <span className="home__brand">Durak Online</span>
          </h1>
          <p className="home__subtitle">
            Play the classic Russian card game with friends online! Create lobbies,
            join games, and enjoy strategic gameplay with players from around the world.
          </p>

          <div className="home__actions">
            <Link to="/create-lobby" className="home__cta-button">
              <Button variant="primary" size="lg">
                Create Lobby
              </Button>
            </Link>
            <Link to="/lobbies">
              <Button variant="secondary" size="lg">
                Browse Lobbies
              </Button>
            </Link>
          </div>
        </div>

        <div className="home__hero-visual">
          <div className="home__game-preview">
            {/* Placeholder for game preview or illustration */}
            <div className="home__cards">
              <div className="home__card"></div>
              <div className="home__card"></div>
              <div className="home__card"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="home__features">
        <div className="home__features-container">
          <h2 className="home__section-title">Why Play Durak Online?</h2>

          <div className="home__features-grid">
            <div className="home__feature-card">
              <div className="home__feature-icon">🎮</div>
              <h3>Easy to Learn</h3>
              <p>Classic Durak rules with intuitive online interface</p>
            </div>

            <div className="home__feature-card">
              <div className="home__feature-icon">🌐</div>
              <h3>Play Anywhere</h3>
              <p>Join games from desktop or mobile devices</p>
            </div>

            <div className="home__feature-card">
              <div className="home__feature-icon">👥</div>
              <h3>Find Players</h3>
              <p>Browse and join public lobbies or create private games</p>
            </div>

            <div className="home__feature-card">
              <div className="home__feature-icon">⚡</div>
              <h3>Real-time Gameplay</h3>
              <p>Fast-paced card action with live multiplayer support</p>
            </div>
          </div>
        </div>
      </div>

      <div className="home__cta">
        <div className="home__cta-content">
          <h2>Ready to Play?</h2>
          <p>Join thousands of players in exciting Durak matches</p>
          <Link to="/lobbies">
            <Button variant="primary" size="lg">
              Start Playing Now
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};