# Feature Specification: Online Durak Lobby System

**Feature Branch**: `001-online-durak-lobby`
**Created**: 2025-10-19
**Status**: Draft
**Input**: [User's Russian requirements]

## User Scenarios & Manual Validation *(mandatory)*

### P1: Basic Lobby Creation - Users can create named lobbies with optional passwords

As a user, I want to create a named lobby with an optional password so that I can control who can join my game session.

**Why this priority**: Core functionality that enables the fundamental multiplayer experience - without lobbies, there's no online game.

**Independent Validation**: Can be fully validated by creating a lobby, setting a name and optional password, and verifying the lobby appears in the lobby list with correct accessibility settings.

**Acceptance Scenarios**:

1. **Given** I'm on the main menu, **When** I click "Create Lobby" and enter a name, **Then** the lobby is created and I'm taken to the lobby screen
2. **Given** I'm creating a lobby, **When** I set a password, **Then** other users need the password to join
3. **Given** I'm creating a lobby, **When** I don't set a password, **Then** any user can join freely

---

### P1: Lobby Discovery - Users can browse and search lobbies by name

As a user, I want to browse available lobbies and search by name so that I can find specific games or friends' lobbies.

**Why this priority**: Essential for users to find and join games - without discovery, lobbies are isolated and useless.

**Independent Validation**: Can be fully validated by creating multiple lobbies with different names, then using the browse/search functionality to find specific lobbies by name.

**Acceptance Scenarios**:

1. **Given** there are multiple lobbies, **When** I browse the lobby list, **Then** I see all public lobbies with their names and player counts
2. **Given** there are many lobbies, **When** I search for a specific name, **Then** only matching lobbies are shown
3. **Given** I'm searching, **When** I clear the search, **Then** all lobbies are shown again

---

### P1: Join Lobby - Users can join lobbies via links or lobby list

As a user, I want to join lobbies either by clicking links or selecting from the lobby list so that I can easily enter game sessions.

**Why this priority**: The primary user journey - without joining, users cannot participate in multiplayer games.

**Independent Validation**: Can be fully validated by creating a public lobby, then joining it from another user session and verifying both users see each other in the lobby.

**Acceptance Scenarios**:

1. **Given** I see a lobby in the list, **When** I click "Join", **Then** I'm added to that lobby
2. **Given** I have a lobby link, **When** I navigate to it, **Then** I'm taken to that lobby
3. **Given** a lobby requires a password, **When** I enter the correct password, **Then** I'm allowed to join

---

### P2: User Profiles - Users can set display names and choose avatars

As a user, I want to set a display name and choose an avatar so that other players can identify me in the game.

**Why this priority**: Important for social features but not essential for basic lobby functionality - can be added after core P1 features work.

**Independent Validation**: Can be fully validated by setting a display name and avatar, joining a lobby, and verifying other players see the chosen identity.

**Acceptance Scenarios**:

1. **Given** I'm in my profile, **When** I set a display name, **Then** it's visible to other players in lobbies
2. **Given** I have avatar options, **When** I select one, **Then** it's shown in the lobby interface
3. **Given** I've set profile details, **When** I join a lobby, **Then** other players see my chosen name and avatar

---

### P2: In-Game Chat - Players can send text messages and use emoji reactions

As a player, I want to send text messages and emoji reactions so that I can communicate with other players during the game.

**Why this priority**: Enhances social interaction but not required for basic lobby functionality - players can still play without chat.

**Independent Validation**: Can be fully validated by joining a lobby with multiple players, sending messages, and verifying all players receive and see the messages.

**Acceptance Scenarios**:

1. **Given** I'm in a lobby, **When** I type a message and send it, **Then** all players in the lobby see it
2. **Given** emoji reactions are available, **When** I select one, **Then** it's displayed to all players
3. **Given** I'm in an active game, **When** I send a message, **Then** it appears in the game chat

---

### P3: Advanced Filters - Users can filter lobbies by capacity and game status

As a user, I want to filter lobbies by capacity and game status so that I can find games that match my preferences.

**Why this priority**: Nice-to-have feature for improving user experience, but not essential for basic functionality.

**Independent Validation**: Can be fully validated by creating lobbies with different capacities and statuses, then using filters to show only lobbies matching specific criteria.

**Acceptance Scenarios**:

1. **Given** there are lobbies of different sizes, **When** I filter by capacity, **Then** only lobbies of that size are shown
2. **Given** lobbies have different statuses, **When** I filter by status, **Then** only matching lobbies appear
3. **Given** I have multiple filters active, **When** I apply them, **Then** only lobbies matching all criteria are shown

---

### Edge Cases

#### 1. Player Disconnection During Active Game

**Resolution Strategies:**
- Implement heartbeat mechanism with 10-second intervals to detect disconnections
- Use WebSocket connection pooling with automatic reconnection logic
- Maintain game state snapshots every 30 seconds for recovery
- Implement graceful degradation where disconnected players become AI-controlled or paused

**Fallback Mechanisms:**
- **Temporary Disconnection (under 30 seconds)**: Player slot reserved, game paused, other players notified
- **Extended Disconnection (30-120 seconds)**: Game continues with AI substitute or spectator mode
- **Permanent Disconnection (over 120 seconds)**: Player eliminated from game, hand distributed to remaining players

**Error Handling:**
- WebSocket `onclose` events trigger immediate game state preservation
- Implement retry logic with exponential backoff for reconnection attempts
- Server-side cleanup removes stale connections after 5 minutes of inactivity
- Client-side local storage maintains user session data for seamless recovery

**Success Criteria Alignment:**
- SC-009: Maintains 99.9% uptime perception through seamless reconnection
- SC-002: Handles disconnections without affecting other 499 concurrent operations

#### 2. Network Latency Affecting Real-time Gameplay

**Resolution Strategies:**
- Implement client-side prediction for immediate UI feedback on actions
- Use interpolation for smooth card animations despite network delays
- Server-side validation with rollback capability for inconsistent states
- Adaptive latency compensation based on measured ping times

**Fallback Mechanisms:**
- **Low Latency (<100ms)**: Real-time gameplay with server validation
- **Medium Latency (100-300ms)**: Predictive actions with visual indicators
- **High Latency (>300ms)**: Turn-based confirmation mode with extended timers
- **Critical Latency (>1000ms)**: Automatic spectator mode until connection improves

**Error Handling:**
- Ping monitoring every 5 seconds with automatic quality adjustment
- Queue actions during latency spikes and process when connection stabilizes
- Visual latency indicators show connection quality to users
- Automatic reconnection to optimal server region if latency persists

**Success Criteria Alignment:**
- SC-006: Messages delivered within 100ms, extended to 500ms during high latency
- SC-007: Search functionality maintains <500ms response time through CDN optimization

#### 3. Invalid or Malicious Input in Chat Messages

**Resolution Strategies:**
- Multi-layer input validation: client-side sanitization + server-side validation
- Implement rate limiting: max 5 messages per 10 seconds per user
- Content filtering with regex patterns for common malicious inputs
- Real-time moderation with user reporting and admin override capabilities

**Fallback Mechanisms:**
- **Basic Filtering**: Remove/replace special characters and excessive symbols
- **Advanced Filtering**: Block messages containing prohibited patterns
- **Emergency Mode**: Disable chat temporarily if attack detected
- **User-controlled**: Individual players can mute specific users

**Error Handling:**
- Invalid messages logged server-side for analysis and pattern detection
- Automatic temporary muting for users sending malformed content
- Admin dashboard for reviewing and managing flagged content
- Graceful degradation: continue game functionality if chat system compromised

**Success Criteria Alignment:**
- SC-003: 95% successful interactions maintained despite input validation overhead
- SC-010: Reduce support tickets through proactive malicious input prevention

#### 4. Race Conditions When Multiple Players Join Simultaneously

**Resolution Strategies:**
- Implement atomic operations for lobby state modifications using database transactions
- Server-side queuing system for join requests with sequential processing
- Optimistic locking with version numbers on lobby state objects
- Redis distributed locks for critical section management

**Fallback Mechanisms:**
- **Request Queuing**: Process join requests in first-come, first-served order
- **State Validation**: Verify lobby state before and after each join attempt
- **Rollback Support**: Reverse partial state changes if conflicts detected
- **Load Balancing**: Distribute high-traffic lobbies across multiple server instances

**Error Handling:**
- Database constraint violations trigger immediate retry with fresh state
- Deadlock detection with automatic resolution through request prioritization
- Comprehensive logging of all race condition attempts for debugging
- User-friendly error messages explain any join failures or delays

**Success Criteria Alignment:**
- SC-001: Multiple simultaneous joins processed within 30-second window
- SC-002: 500 concurrent operations handled without race condition failures

#### 5. Browser Compatibility Issues Across Different Devices

**Browser Compatibility Matrix:**

| Browser | Minimum Version | WebSocket Support | Real-time Features | Fallback Protocol | Performance Rating |
|---------|----------------|-------------------|-------------------|-------------------|-------------------|
| Chrome  | 60+           | ✅ Full           | ✅ All features   | HTTP/2 polling   | ⭐⭐⭐⭐⭐ (Excellent) |
| Firefox | 55+           | ✅ Full           | ✅ All features   | HTTP/2 polling   | ⭐⭐⭐⭐⭐ (Excellent) |
| Safari  | 12+           | ✅ Full           | ✅ All features   | HTTP/2 polling   | ⭐⭐⭐⭐⭐ (Excellent) |
| Edge    | 79+           | ✅ Full           | ✅ All features   | HTTP/2 polling   | ⭐⭐⭐⭐⭐ (Excellent) |
| Chrome Android | 60+    | ✅ Full           | ✅ All features   | HTTP/2 polling   | ⭐⭐⭐⭐ (Good)      |
| Safari iOS     | 12+    | ✅ Full           | ✅ All features   | HTTP/2 polling   | ⭐⭐⭐⭐ (Good)      |
| Samsung Internet | 8+   | ✅ Full           | ✅ All features   | HTTP/2 polling   | ⭐⭐⭐⭐ (Good)      |
| Firefox Android | 55+   | ✅ Full           | ✅ All features   | HTTP/2 polling   | ⭐⭐⭐⭐ (Good)      |
| Opera   | 47+           | ✅ Full           | ✅ All features   | HTTP/2 polling   | ⭐⭐⭐⭐ (Good)      |
| IE 11   | N/A           | ❌ Limited        | ⚠️ Reduced (no WebSocket) | HTTP/1.1 polling | ⭐⭐ (Poor)        |

**Mobile Device Compatibility:**

**High-End Devices (Flagship smartphones, modern tablets):**
- ✅ Full feature support with optimal performance
- ✅ WebSocket real-time communication at 60fps
- ✅ Hardware-accelerated animations and transitions
- ✅ Multi-touch gesture support for advanced interactions
- ✅ Push notifications and background sync capability

**Mid-Range Devices (Modern smartphones 2-3 years old):**
- ✅ Core features with reduced visual effects
- ✅ WebSocket support with adaptive frame rate (30-60fps)
- ✅ Essential animations with fallback to CSS transitions
- ✅ Touch optimization with gesture recognition
- ⚠️ Limited background processing (notifications may delay)

**Low-End Devices (Budget smartphones, older tablets):**
- ⚠️ Basic features only with simplified UI
- ⚠️ HTTP polling fallback (reduced real-time responsiveness)
- ⚠️ Disabled animations, static card representations
- ✅ Touch support with basic tap/swipe detection
- ❌ Background sync disabled (requires active tab)

**Specific Mobile Optimizations:**
- **Touch Target Sizes**: Minimum 44px × 44px for all interactive elements
- **Viewport Handling**: Responsive design supporting 320px to 2560px width
- **Orientation Support**: Both portrait and landscape modes with adaptive layouts
- **Network Awareness**: Automatic quality adjustment based on connection type (2G/3G/4G/5G/WiFi)
- **Battery Optimization**: Reduced animations and polling frequency on low battery

**Resolution Strategies:**
- Progressive enhancement starting with core features for older browsers
- Feature detection rather than browser sniffing for capability assessment
- Polyfills for modern JavaScript features with graceful degradation
- Responsive design with adaptive touch controls for mobile devices
- Dynamic quality adjustment based on device capabilities and network conditions

**Fallback Mechanisms:**
- **Modern Browsers**: Full feature set with WebSocket and WebRTC support
- **Legacy Browsers**: HTTP polling fallback with reduced real-time features
- **Mobile Devices**: Touch-optimized interface with gesture support
- **Low-end Devices**: Simplified graphics and reduced animation complexity
- **Offline Mode**: Service Worker caching for basic functionality without connectivity

**Error Handling:**
- Browser compatibility check on application load with feature warnings
- Automatic fallback to compatible protocols if WebSocket unavailable
- Memory usage monitoring with automatic quality reduction on resource-constrained devices
- Network connectivity detection with offline queue and sync when reconnected
- Comprehensive error reporting for debugging browser-specific issues

**Success Criteria Alignment:**
- SC-003: 95% successful join rate maintained across all supported browsers
- SC-008: Profile customization works across 90% of user browsers within first week
- SC-011: Mobile users experience <2 second load times on 4G connections

## Clarifications *(mandatory)*

### Game Variant Decision

**Q: Which variant of Durak should be implemented and what are the key rule decisions?**
**A: D - Custom Hybrid (Mix of multiple variants with specific rule customizations)**

The system will implement a custom hybrid variant of Durak that combines elements from multiple traditional variants with specific rule customizations to be defined. This approach allows for:

- Flexibility in rule design based on user preferences and game balance requirements
- Ability to incorporate modern gaming features while maintaining core Durak gameplay
- Customization options that can be adjusted based on player feedback and testing

### Custom Hybrid Durak Rules

**Core Rules (Podkidnoy Durak):**

- **36-card deck**: Uses cards from 6 to Ace (6-7-8-9-10-J-Q-K-A), removing cards 2-5 from standard deck
- **2-6 players**: Supports 2 to 6 players in clockwise turn order
- **Attack/Defense mechanics**: Attacker plays cards, defender must beat them with higher cards or pick up; other players can add cards to attack if they match ranks
- **Card adding**: Players can add cards of the same rank as existing attack cards, up to the maximum attack limit
- **Winning conditions**: Player who gets rid of all cards first wins the round; game continues until only one player has cards (the Durak)
- **Durak designation**: Player who loses the round becomes the Durak and deals next round; Durak rotates after each round

**Custom Hybrid Elements:**

- **Configurable attack limits**: Maximum 6 cards per attack (configurable from 1-6), prevents endless card adding
- **Optional draw pile variant**: When deck runs out, players can optionally continue playing with remaining cards or enable "draw pile" mode where cards are reused after shuffling
- **Simplified ranking**: No suit hierarchy - cards only compare by rank value, making it more accessible for new players (6 lowest, A highest)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to create named lobbies with configurable maximum player capacity
- **FR-002**: System MUST support optional password protection for lobbies to control access
- **FR-003**: Users MUST be able to browse and search available lobbies by name
- **FR-004**: System MUST enable users to join lobbies via direct selection or invitation links
- **FR-005**: System MUST maintain real-time lobby state including player count and game status with state updates delivered within ≤100ms latency threshold
- **FR-006**: Users MUST be able to set display names for identification in lobbies
- **FR-007**: System MUST provide avatar selection for user profile customization
- **FR-008**: System MUST support text messaging between players in lobbies
- **FR-009**: System MUST enable emoji reactions for player communication
- **FR-010**: System MUST provide filtering options for lobbies by capacity and game status
- **FR-011**: System MUST handle user disconnections gracefully without breaking lobby integrity using a 3-tier fallback system: (1) under 30 seconds - player slot reserved with game paused, (2) 30-120 seconds - game continues with AI substitute or spectator mode, (3) over 120 seconds - player eliminated with hand distributed to remaining players
- **FR-012**: System MUST validate lobby capacity limits and prevent over-joining
- **FR-013**: System MUST support lobby links for easy sharing and direct access using URL format `/lobby/{lobbyId}?join=true` with optional query parameters: `?password={password}` for password-protected lobbies, `?direct=true` to bypass lobby list and go straight to join confirmation, and `?source={source}` for tracking referral source (e.g., `?source=lobby-list`, `?source=direct-invite`)
- **FR-014**: System MUST implement a custom hybrid Durak variant with configurable rule sets including attack limits (1-6 cards per attack), draw pile mode (enabled/disabled for card reuse after deck depletion), and ranking system (simplified rank-only comparison without suit hierarchy)

### Key Entities *(include if feature involves data)*

- **Lobby**: Represents a game session waiting area with attributes like name, password (optional), max_players, current_players, status, and creation timestamp. Related to User Profile through many-to-many relationship (players in lobby) and to Game Session through one-to-one relationship (when game starts).

- **User Profile**: Represents a player's identity with attributes like display_name, avatar_id, and user_id. Related to Lobby through many-to-many relationship (player can be in multiple lobbies over time) and to Chat Message through one-to-many relationship (messages sent by user).

- **Chat Message**: Represents communication between players with attributes like content, timestamp, sender_id, and lobby_id. Related to User Profile through many-to-one relationship (messages belong to senders) and to Lobby through many-to-one relationship (messages belong to specific lobbies).

- **Game Session**: Represents an active Podkidnoy Durak game using a 36-card deck (6-A) with 2-6 players, featuring configurable attack limits (max 6 cards), optional draw pile variant, and simplified ranking (no suit hierarchy). Key attributes include lobby_id, start_time, status, current_round, current_attacker, current_defender, cards_in_play, remaining_deck_size, attack_limit_setting, and draw_pile_enabled. Related to Lobby through many-to-one relationship (session created from lobby) and manages game state including attack/defense mechanics, card adding rules, and Durak rotation according to the implemented hybrid Podkidnoy variant rules.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a lobby and have another user join within 30 seconds of lobby creation
- **SC-002**: System handles 500 concurrent lobby operations without performance degradation
- **SC-003**: 95% of users successfully join their intended lobby on first attempt
- **SC-004**: Average time from lobby discovery to game start is under 2 minutes
- **SC-005**: User engagement increases by 40% as measured by average session duration
- **SC-006**: Chat system delivers messages to all lobby participants within 100ms
- **SC-007**: Lobby search returns results in under 500ms even with 1000+ active lobbies
- **SC-008**: 90% of users utilize profile customization features within first week
- **SC-009**: System maintains 99.9% uptime for lobby services during peak hours
- **SC-010**: Reduce lobby-related support tickets by 60% through improved UX

