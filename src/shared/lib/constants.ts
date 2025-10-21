// Application constants

export const APP_CONFIG = {
  NAME: 'Durak Online',
  VERSION: '1.0.0',
  DESCRIPTION: 'Online multiplayer Durak card game',
} as const;

export const GAME_CONFIG = {
  MIN_PLAYERS: 2,
  MAX_PLAYERS: 6,
  TOTAL_CARDS: 36,
  CARDS_PER_PLAYER: 6,
  TRUMP_SELECTION: 'FIRST_CARD' as const,
} as const;

export const CARD_CONFIG = {
  SUITS: ['hearts', 'diamonds', 'clubs', 'spades'] as const,
  RANKS: ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'] as const,
  SUIT_SYMBOLS: {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠',
  } as const,
} as const;

export const API_CONFIG = {
  BASE_URL: 'http://localhost:3001',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
} as const;

export const UI_CONFIG = {
  ANIMATION_DURATION: 300,
  DEBOUNCE_DELAY: 300,
  TOAST_DURATION: 5000,
} as const;

export const ROUTES = {
  HOME: '/',
  LOBBY: '/lobby',
  GAME: '/game/:id',
  PROFILE: '/profile',
} as const;

export const STORAGE_KEYS = {
  USER_PREFERENCES: 'durak_user_preferences',
  GAME_SETTINGS: 'durak_game_settings',
  AUTH_TOKEN: 'durak_auth_token',
} as const;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection failed. Please check your internet connection.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  GAME_NOT_FOUND: 'Game not found or has ended.',
  INVALID_MOVE: 'Invalid move. Please check the game rules.',
} as const;