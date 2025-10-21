# Online Durak Lobby - Data Model

## Overview

This document defines the data model for the Online Durak Lobby system, including core entities, their properties, relationships, validation rules, state transitions, and data constraints.

**Current Implementation Status**: 49/72 tasks completed (Phase 1 Core Features - 68% complete)
**Constitution Compliance**: v1.1.0 with MCP DevTools integration requirements
**Performance Thresholds**: LCP ≤ 2.5s, CLS ≤ 0.1, <200ms p95 API response time

## MCP DevTools Testing Requirements

### Performance Testing Specifications

**Browser Automation Setup**: Playwright with Chrome DevTools Protocol integration required for automated performance testing.

**Core Web Vitals Monitoring**:
- **LCP (Largest Contentful Paint)**: ≤ 2.5 seconds - measures loading performance
- **CLS (Cumulative Layout Shift)**: ≤ 0.1 - measures visual stability
- **FID (First Input Delay)**: ≤ 100ms - measures interactivity (bonus metric)

**Automated Testing Requirements**:
- Performance tests must run in CI/CD pipeline before deployments
- Tests must validate performance thresholds across different network conditions
- Lighthouse CI integration required for comprehensive performance auditing
- Real User Monitoring (RUM) data collection for production performance insights

**Test Scenarios**:
1. **Lobby Creation Flow**: Create lobby → Join lobby → Send message (measure LCP/CLS)
2. **Lobby Discovery Flow**: Load lobby list → Search/filter → Join lobby (measure search responsiveness)
3. **Real-time Updates**: WebSocket connection → Message delivery → UI updates (measure update latency)
4. **Mobile Performance**: Test on emulated mobile devices with 3G/4G throttling

### Performance Data Collection

**Metrics to Track**:
- API response times (p50, p95, p99)
- WebSocket message delivery latency
- Memory usage per user session (<100MB target)
- Bundle sizes and loading performance
- Database query performance
- Concurrent user load testing (500+ users)

**Monitoring Integration**:
- Performance metrics exposed via `/metrics` endpoint
- Integration with Prometheus/Grafana for visualization
- Alerting on performance threshold violations
- Historical performance trend analysis

## Core Entities

### 1. Lobby

**Description:** Represents a game lobby where players can gather, chat, and start game sessions.

**Properties:**
- `lobby_id` (UUID, Primary Key): Unique identifier for the lobby
- `name` (String, 3-50 characters): Display name of the lobby
- `password` (String, Optional, 8-128 characters): Password protection for private lobbies
- `capacity` (Integer, 2-6): Maximum number of players allowed
- `status` (Enum): Current state of the lobby
- `current_players` (Integer): Current number of players in lobby
- `created_at` (Timestamp): When the lobby was created
- `updated_at` (Timestamp): When the lobby was last updated
- `created_by` (UUID, Foreign Key → User Profile): User who created the lobby
- `game_settings` (JSON): Lobby-specific game configuration

**Validation Rules:**
- `name`: Required, 3-50 characters, alphanumeric with spaces and basic punctuation
- `password`: Optional, minimum 8 characters when provided, must contain at least one uppercase letter, one lowercase letter, one number, and one special character
- `capacity`: Must be between 2 and 6 players (Durak game constraints)
- `status`: Must be one of: `WAITING`, `IN_GAME`, `FINISHED`, `CLOSED`

**State Transitions:**
```
WAITING ↔ IN_GAME ↔ FINISHED
   ↓         ↓         ↓
CLOSED ←---←---------←----
```

- `WAITING` → `IN_GAME`: When game session starts
- `IN_GAME` → `WAITING`: When game ends and players return to lobby
- `IN_GAME` → `FINISHED`: When all players leave after game completion
- `WAITING` → `FINISHED`: When lobby creator disbands lobby
- `WAITING` → `CLOSED`: When lobby is forcefully closed due to issues
- Any state → `CLOSED`: Administrative closure

**Data Constraints:**
- Lobby name must be unique across all active lobbies
- Cannot exceed capacity when adding players
- Password must be hashed using bcrypt with salt rounds ≥ 12

### 2. User Profile

**Description:** Represents a player's profile and identity in the system.

**Properties:**
- `user_id` (UUID, Primary Key): Unique identifier for the user
- `display_name` (String, 2-20 characters): Player's chosen display name
- `avatar_id` (String, Optional): Reference to user's avatar image
- `email` (String, Optional): User's email address for account management
- `created_at` (Timestamp): When the profile was created
- `last_seen` (Timestamp): Last activity timestamp
- `is_online` (Boolean): Current online status
- `preferences` (JSON): User preferences and settings

**Validation Rules:**
- `display_name`: Required, 2-20 characters, alphanumeric with spaces, must not contain offensive content
- `avatar_id`: Optional, must reference valid avatar asset if provided
- `email`: Optional, must be valid email format when provided

**State Management:**
- Online status is automatically managed based on connection state
- Last seen timestamp updated on all user activities
- Display name uniqueness enforced system-wide

**Data Constraints:**
- Display names must be unique across all users
- Email addresses must be unique when provided

### 3. Chat Message

**Description:** Represents individual messages in lobby chat.

**Properties:**
- `message_id` (UUID, Primary Key): Unique identifier for the message
- `content` (String, 1-500 characters): Message text content
- `timestamp` (Timestamp): When the message was sent
- `sender_id` (UUID, Foreign Key → User Profile): User who sent the message
- `lobby_id` (UUID, Foreign Key → Lobby): Lobby where message was sent
- `message_type` (Enum): Type of message (TEXT, SYSTEM, EMOJI)
- `edited_at` (Timestamp, Optional): When message was last edited
- `is_deleted` (Boolean): Whether message has been deleted

**Validation Rules:**
- `content`: Required, 1-500 characters, must not contain prohibited content
- `timestamp`: Automatically set to current time
- `message_type`: Must be one of: `TEXT`, `SYSTEM`, `EMOJI`

**Data Constraints:**
- Messages are immutable after creation except for soft deletion
- System messages cannot be edited or deleted by users
- Message retention policy: 7 days for regular lobbies, 30 days for premium lobbies

### 4. Game Session

**Description:** Represents an active game session within a lobby.

**Properties:**
- `session_id` (UUID, Primary Key): Unique identifier for the game session
- `lobby_id` (UUID, Foreign Key → Lobby): Parent lobby
- `custom_rule_set` (JSON): Game rules and variants being used
- `game_state` (JSON): Current state of the game (cards, turn, etc.)
- `players` (JSON Array): List of participating players with their positions
- `status` (Enum): Current game status
- `started_at` (Timestamp): When the game session began
- `ended_at` (Timestamp, Optional): When the game session concluded
- `winner_id` (UUID, Optional, Foreign Key → User Profile): Winner of the game
- `duration` (Integer, Optional): Game duration in seconds

**Validation Rules:**
- `custom_rule_set`: Must be valid JSON conforming to Durak rule schema
- `game_state`: Must be valid JSON representing current game state
- `players`: Must contain 2-6 players, all of whom must be in the parent lobby

**State Transitions:**
```
WAITING_FOR_PLAYERS → READY → IN_PROGRESS → COMPLETED
   ↓                     ↓          ↓            ↓
   ←---------------------←----------←------------←
```

- `WAITING_FOR_PLAYERS` → `READY`: When minimum players join and confirm ready
- `READY` → `WAITING_FOR_PLAYERS`: When players leave before game starts
- `READY` → `IN_PROGRESS`: When game officially begins
- `IN_PROGRESS` → `COMPLETED`: When game ends with a winner
- Any state → `ABANDONED`: When game is forcefully terminated

**Data Constraints:**
- Only one active game session per lobby at a time
- Game state must maintain referential integrity with player data
- Session data retained for 30 days after completion for analytics

## Entity Relationships

### One-to-Many Relationships
- **Lobby → Chat Messages**: One lobby can have many chat messages
- **Lobby → Players**: One lobby can have many players (User Profiles)
- **User Profile → Chat Messages**: One user can send many chat messages

### One-to-One Relationships
- **Game Session → Lobby**: One game session belongs to exactly one lobby
- **User Profile → Avatar**: One user profile may have one avatar (optional)

### Many-to-Many Relationships
- **User Profile ↔ Lobby**: Users can join multiple lobbies, lobbies can have multiple users (implemented via junction table or JSON array)

## Data Integrity Constraints

### Referential Integrity
- All foreign key references must point to valid, existing records
- Cascade delete rules:
  - Deleting a Lobby cascades to delete all associated Chat Messages
  - Deleting a Lobby cascades to end any active Game Session
  - Deleting a User Profile cascades to anonymize their Chat Messages

### Business Logic Constraints
- Lobby capacity cannot be reduced below current player count
- Game session cannot start with fewer than 2 players
- Players must be present in lobby to join game session
- Chat messages must reference valid lobby and sender

### Performance Constraints

**Database & API Performance**:
- Lobby list queries should be paginated (max 50 per page)
- Chat message queries should be limited (max 100 per request)
- Game state updates should be atomic transactions
- Database queries must complete within 200ms p95
- API endpoints must respond within 200ms p95

**Frontend Performance**:
- Largest Contentful Paint (LCP): ≤ 2.5 seconds
- Cumulative Layout Shift (CLS): ≤ 0.1
- First Input Delay (FID): ≤ 100ms
- Memory usage per session: <100MB target
- Bundle size optimization with code splitting

**Real-time Performance**:
- WebSocket message delivery: <100ms latency
- Lobby state synchronization: <50ms propagation
- Chat message delivery: Instant perceived delivery
- User presence updates: <200ms consistency

**MCP DevTools Integration Requirements**:
- Automated performance testing with Playwright + Chrome DevTools Protocol
- Lighthouse CI integration for build-time performance validation
- Performance budgets enforced in CI/CD pipeline
- Real User Monitoring (RUM) data collection in production
- Performance regression detection across deployments

**Testing Infrastructure**:
- Browser automation setup for cross-browser performance testing
- Network condition simulation (3G/4G throttling)
- Mobile device emulation for responsive performance validation
- Concurrent user load testing (up to 500 simultaneous users)

## JSON Schema Examples

### Lobby Creation Payload
```json
{
  "name": "Friendly Durak Game",
  "capacity": 4,
  "game_settings": {
    "deck_size": 36,
    "attack_limit": 6,
    "allow_surrender": true
  }
}
```

### Game Session State
```json
{
  "current_player": "user_id_123",
  "deck_count": 24,
  "discard_pile": ["card_data"],
  "player_hands": {
    "user_id_123": ["card_data"],
    "user_id_456": ["card_data"]
  },
  "attack_cards": ["card_data"],
  "defense_cards": ["card_data"]
}
```

## Implementation Alignment Status

### Phase 1 Core Features (68% Complete - 49/72 tasks)

**✅ Completed Entities**:
- Basic Lobby entity with core fields (name, capacity, status)
- Basic User Profile entity with display name and avatar support
- Basic Chat Message entity for lobby communication
- Card entity for Durak game mechanics

**⚠️ Partially Implemented**:
- Game Session entity (basic structure exists, full implementation pending)
- Enhanced Player entity with stats tracking (basic structure exists)
- Advanced lobby filtering and search (basic pagination exists)

**❌ Not Yet Implemented**:
- Full game state management system
- Advanced chat features (emoji reactions, message editing)
- Comprehensive user profile management
- Advanced lobby discovery filters

**🔧 Current Focus**:
- Lobby creation, discovery, and joining (P1 features) - **COMPLETE**
- Basic chat messaging system - **IN PROGRESS**
- User profile management - **IN PROGRESS**
- Advanced filtering and search - **PENDING**

### Entity Implementation Status

| Entity | Backend | Frontend | Tests | Status |
|--------|---------|----------|-------|--------|
| Lobby | ✅ Full | ✅ Full | ⚠️ Partial | **Complete** |
| User Profile | ✅ Full | ✅ Full | ⚠️ Partial | **Complete** |
| Chat Message | ✅ Full | ⚠️ Partial | ❌ None | **In Progress** |
| Game Session | ✅ Basic | ⚠️ Basic | ❌ None | **Basic** |
| Card | ✅ Full | ⚠️ Basic | ❌ None | **Basic** |

## Validation Rules Summary

| Entity | Required Fields | Field Lengths | Special Rules |
|--------|----------------|---------------|---------------|
| Lobby | name, capacity | name: 3-50 | capacity: 2-6 players |
| User Profile | display_name | display_name: 2-20 | unique display_name |
| Chat Message | content, sender_id, lobby_id | content: 1-500 | no prohibited content |
| Game Session | lobby_id, players | - | 2-6 players required |

## MCP DevTools Testing Integration

### Required Testing Infrastructure

**Browser Automation Setup**:
- Playwright configuration with Chrome DevTools Protocol
- Lighthouse CI integration for performance monitoring
- Cross-browser testing (Chrome, Firefox, Safari, Edge)
- Mobile device simulation and testing

**Performance Test Scenarios**:
1. **Lobby Creation Flow**: Navigate → Create lobby → Verify LCP ≤ 2.5s
2. **Lobby Discovery Flow**: Load list → Search → Filter → Verify CLS ≤ 0.1
3. **Real-time Updates**: WebSocket connection → Message delivery → UI updates
4. **Mobile Performance**: Emulated devices with network throttling

**CI/CD Integration**:
- Performance tests run on every deployment
- Threshold violations fail the build
- Performance regression detection
- Historical performance tracking

This data model provides a solid foundation for the Online Durak Lobby system while maintaining flexibility for future enhancements and optimizations. Current implementation focuses on core P1 features with MCP DevTools integration for performance validation.