import React, { useMemo, useCallback, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from './Button';
import './Navigation.css';

/**
 * Navigation component for the application header
 * Provides navigation links and user actions
 */
export const Navigation = React.memo(() => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = useMemo(() => [
    { path: '/', label: 'Home' },
    { path: '/lobbies', label: 'Browse Lobbies' },
    { path: '/create-lobby', label: 'Create Lobby' },
    { path: '/profile', label: 'Profile' },
  ], []);

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const handleSignOut = useCallback(() => {
    // Handle sign out logic
    console.log('Sign out clicked');
  }, []);

  return (
    <>
      {/* Skip to main content link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <nav className="navigation" role="navigation" aria-label="Main navigation">
        <div className="navigation__container">
          <div className="navigation__brand">
            <Link
              to="/"
              className="navigation__brand-link"
              onClick={closeMobileMenu}
              aria-label="Durak Online home"
            >
              Durak Online
            </Link>
          </div>

        {/* Desktop Navigation */}
        <div className="navigation__menu">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`navigation__link ${
                location.pathname === item.path ? 'navigation__link--active' : ''
              }`}
              onClick={closeMobileMenu}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="navigation__actions">
          <Button variant="secondary" size="sm" onClick={handleSignOut}>
            Sign Out
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className={`navigation__mobile-toggle ${isMobileMenuOpen ? 'navigation__mobile-toggle--active' : ''}`}
          onClick={toggleMobileMenu}
          aria-label="Toggle mobile menu"
        >
          <span className="navigation__hamburger-line"></span>
          <span className="navigation__hamburger-line"></span>
          <span className="navigation__hamburger-line"></span>
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <div className={`navigation__mobile-menu ${isMobileMenuOpen ? 'navigation__mobile-menu--open' : ''}`}>
        <div className="navigation__mobile-menu-content">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`navigation__mobile-link ${
                location.pathname === item.path ? 'navigation__mobile-link--active' : ''
              }`}
              onClick={closeMobileMenu}
            >
              {item.label}
            </Link>
          ))}
          <div className="navigation__mobile-actions">
            <Button variant="secondary" size="sm" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
     </nav>
   </>
 );
});