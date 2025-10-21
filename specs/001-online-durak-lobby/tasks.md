---
description: "Task list for Online Durak Lobby feature implementation"
---

# Tasks: Online Durak Lobby System

**Input**: Design documents from `/specs/001-online-durak-lobby/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/
**Current Status**: 49/103 tasks completed (48% complete) - P1 features complete, P2 features in progress, coverage gaps addressed

**Testing**: Browser-based performance testing with MCP DevTools (per constitution v1.1.0). Performance thresholds: LCP ≤ 2.5s, CLS ≤ 0.1. Constitution compliance: CONDITIONAL PASS (browser automation integration required). Focus on user acceptance testing and MCP DevTools validation.

**Organization**: Tasks are grouped by user story to enable independent implementation and manual validation of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions (Feature-Sliced Design)
- **Pages**: `src/pages/[page-name]/` - Page-level components and routing
- **Widgets**: `src/widgets/[widget-name]/` - Complex composite UI components
- **Features**: `src/features/[feature-name]/` - Feature-specific logic and UI
- **Entities**: `src/entities/[entity-name]/` - Business entities and types
- **Shared**: `src/shared/` - Shared utilities, API clients, and types
- **App**: `src/app/` - Application configuration and global setup

---

## Phase 10: MCP DevTools Integration & Performance Testing

**Purpose**: Browser automation and performance testing infrastructure for constitution v1.1.0 compliance

**Critical Gap**: Browser automation setup required for automated performance testing (LCP ≤ 2.5s, CLS ≤ 0.1)

- [ ] T073 [P] Setup Playwright with Chrome DevTools Protocol integration in playwright.config.ts (reference contracts/openapi.yaml performance endpoints) [SC-001, SC-003, SC-007, SC-008, SC-010]
- [ ] T074 [P] Implement performance test infrastructure in tests/performance/ (Core Web Vitals monitoring, Lighthouse CI integration) [SC-001, SC-003, SC-007, SC-008, SC-010]
- [ ] T075 Create automated browser tests for lobby creation flow (measure LCP ≤ 2.5s) in tests/e2e/lobby-creation.spec.ts [SC-001, SC-003]
- [ ] T076 Create automated browser tests for lobby discovery flow (measure CLS ≤ 0.1) in tests/e2e/lobby-discovery.spec.ts [SC-003, SC-007, SC-008]
- [ ] T077 Create automated browser tests for real-time updates (WebSocket performance) in tests/e2e/realtime-updates.spec.ts [SC-004, SC-010]
- [ ] T078 Create automated browser tests for mobile performance (emulated devices with network throttling) in tests/e2e/mobile-performance.spec.ts [SC-001, SC-002, SC-003]
- [ ] T079 Implement performance monitoring dashboard with real-time metrics collection [SC-007, SC-008, SC-010]
- [ ] T080 Add performance budgets and CI/CD integration (fail builds on threshold violations) [SC-001, SC-003, SC-007, SC-008, SC-010]
- [ ] T081 Create MCP DevTools server for advanced browser automation scenarios [SC-001, SC-003, SC-004, SC-007, SC-008, SC-010]
- [ ] T082 Implement load testing with Artillery.io for concurrent user simulation (500+ users) [SC-006, SC-009]

**Checkpoint**: Performance testing infrastructure ready - constitution v1.1.0 compliance achieved

---

## Phase 11: Performance Monitoring & Optimization

**Purpose**: Continuous performance monitoring and optimization for production readiness

- [ ] T083 [P] Implement Real User Monitoring (RUM) data collection in src/shared/lib/analytics.ts [SC-007, SC-008, SC-010]
- [ ] T084 [P] Add performance metrics endpoints (GET /performance/metrics) in backend/src/controllers/performance-controller.ts [SC-007, SC-008, SC-010]
- [ ] T085 [P] Implement Lighthouse audit automation (POST /performance/lighthouse) in backend/src/services/lighthouse-service.ts [SC-001, SC-003, SC-007, SC-008]
- [ ] T086 Add bundle analysis and optimization tools (webpack-bundle-analyzer integration) [SC-001, SC-003, SC-007, SC-008]
- [ ] T087 Implement Core Web Vitals tracking in production environment [SC-001, SC-003, SC-007, SC-008, SC-010]
- [ ] T088 Create performance regression detection system [SC-001, SC-003, SC-007, SC-008, SC-010]
- [ ] T089 Add memory leak detection and monitoring for long-running sessions [SC-006, SC-009]
- [ ] T090 Implement automated performance alerting for threshold violations [SC-007, SC-008, SC-010]
- [ ] T091 Create performance optimization dashboard for development team [SC-001, SC-003, SC-007, SC-008, SC-010]
- [ ] T092 Add database query performance monitoring and optimization [SC-006, SC-007, SC-009]

**Checkpoint**: Production performance monitoring ready - all performance thresholds continuously validated

---

## Phase 12: Coverage Gap Resolution

**Purpose**: Address identified coverage gaps for FR-013, FR-014, and comprehensive edge case handling

### FR-013: Lobby Links Implementation (T093-T095)

**Purpose**: URL generation and validation system for shareable lobby links

- [ ] T093 [P] [FR-013] Implement URL generation utility in src/shared/lib/url-generator.ts (generate shareable lobby links with validation) [SC-001, SC-002]
- [ ] T094 [FR-013] Create URL validation service in src/shared/lib/url-validator.ts (validate lobby link format and extract lobby ID) [SC-002, SC-007]
- [ ] T095 [FR-013] Add shareable link component in src/features/lobby-links/ui/share-link.tsx (copy-to-clipboard functionality with link preview) [SC-001, SC-005]

### FR-014: Custom Durak Rules Implementation (T096-T098)

**Purpose**: Rule customization validation and implementation system

- [ ] T096 [P] [FR-014] Create rule validation service in src/features/custom-rules/lib/rule-validator.ts (validate custom rule combinations and conflicts) [SC-002, SC-007]
- [ ] T097 [FR-014] Implement rule customization API in src/features/custom-rules/lib/rule-api.ts (save/load custom rule sets) [SC-006, SC-007]
- [ ] T098 [FR-014] Create rule customization UI in src/features/custom-rules/ui/rule-configurator.tsx (visual rule selection interface) [SC-001, SC-005]

### Edge Case Testing Implementation (T099-T103)

**Purpose**: Comprehensive edge case handling and specific testing scenarios

- [ ] T099 [P] [Edge-1] Implement concurrent join attempt handling in src/features/join-lobby/lib/concurrent-join-handler.ts (race condition prevention) [SC-002, SC-006]
- [ ] T100 [Edge-2] Create network interruption recovery in src/shared/lib/network-recovery.ts (handle connection drops during lobby operations) [SC-010]
- [ ] T101 [Edge-3] Implement large lobby stress testing in tests/performance/large-lobby-tests.spec.ts (1000+ player lobbies) [SC-006, SC-009]
- [ ] T102 [Edge-4] Add browser compatibility testing in tests/compatibility/browser-matrix.spec.ts (cross-browser validation) [SC-001, SC-003]
- [ ] T103 [Edge-5] Create data corruption recovery in src/shared/lib/data-recovery.ts (handle malformed lobby data gracefully) [SC-002, SC-007]

**Checkpoint**: All coverage gaps addressed - FR-013, FR-014, and edge cases fully implemented and tested

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create project structure per Feature-Sliced Design in src/ [SC-006, SC-007, SC-009] ✅ 2025-10-20T01:03:22Z - Project structure implemented with pages/, widgets/, features/, entities/, shared/, app/ directories
- [X] T002 Initialize TypeScript project with strict mode in tsconfig.json [SC-006, SC-007] ✅ 2025-10-20T01:03:34Z - TypeScript configured with strict mode and proper path resolution
- [X] T003 [P] Configure ESLint + Prettier for code quality in eslint.config.js and .prettierrc [SC-006, SC-007] ✅ 2025-10-20T01:03:47Z - ESLint and Prettier configured with React and TypeScript rules
- [X] T004 [P] Set up design system with CSS custom properties in src/app/styles/ [SC-005, SC-006] ✅ 2025-10-20T01:03:47Z - CSS custom properties and design tokens implemented
- [X] T005 [P] Initialize React 18+ app structure in src/app/main.tsx [SC-006, SC-007] ✅ 2025-10-20T01:03:47Z - React 18+ app structure with providers and routing initialized

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T006 Setup database schema for Lobby, UserProfile, ChatMessage, GameSession entities in src/shared/api/ (reference OpenAPI schemas: Lobby, UserProfile, ChatMessage) [SC-006, SC-007, SC-009, SC-010] ✅ 2025-10-20T01:03:54Z - Database schema interfaces and types created for all core entities
- [X] T007 [P] Implement API client and HTTP utilities in src/shared/api/client.ts (reference OpenAPI endpoints and response schemas) [SC-001, SC-002, SC-003, SC-006, SC-007, SC-008, SC-009] ✅ 2025-10-20T01:03:54Z - HTTP client with request/response interceptors and error handling
- [X] T008 [P] Setup WebSocket connection for real-time updates in src/shared/api/websocket.ts (reference OpenAPI real-time features) [SC-004, SC-010] ✅ 2025-10-20T01:03:54Z - WebSocket connection manager with reconnection and event handling
- [X] T009 [P] Create base entity types and interfaces in src/entities/index.ts (reference OpenAPI schemas: Lobby, UserProfile, ChatMessage) [SC-001, SC-002, SC-003, SC-005, SC-006, SC-007, SC-009] ✅ 2025-10-20T01:03:54Z - Base entity types and common interfaces for all entities
- [X] T010 Configure error handling and logging infrastructure in src/shared/lib/ (reference error codes in contracts/error-codes.json) [SC-002, SC-007] ✅ 2025-10-20T01:03:54Z - Error handling utilities and logging system implemented
- [X] T011 Setup environment configuration management in src/app/providers/ [SC-006, SC-007, SC-009] ✅ 2025-10-20T01:03:54Z - Environment variables and configuration management system
- [X] T012 [P] Create shared UI components (Button, Input, Card) in src/shared/ui/ [SC-001, SC-002, SC-003, SC-005] ✅ 2025-10-20T01:03:54Z - Reusable UI components with proper styling and accessibility

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Basic Lobby Creation (Priority: P1) 🎯 MVP

**Goal**: Users can create named lobbies with optional passwords - core functionality for multiplayer experience

**Independent Test**: Create lobby, set name/password, verify it appears in lobby list with correct accessibility

### Implementation for User Story 1

- [X] T013 [P] [US1] Create Lobby entity types in src/entities/lobby/lib/types.ts (reference OpenAPI Lobby schema) [SC-001, SC-006, SC-009] ✅ 2025-10-20T01:04:08Z - Lobby entity types with proper TypeScript interfaces and enums
- [X] T014 [P] [US1] Create UserProfile entity types in src/entities/user-profile/lib/types.ts (reference OpenAPI UserProfile schema) [SC-001, SC-002, SC-005] ✅ 2025-10-20T01:04:08Z - UserProfile entity types with avatar and display name fields
- [X] T015 [US1] Implement lobby creation API service in src/features/lobby-creation/lib/lobby-api.ts (depends on T013, T014) (reference OpenAPI POST /lobbies endpoint, CreateLobbyRequest schema, error codes: LOBBY_NAME_EXISTS, VALIDATION_ERROR) [SC-001, SC-006, SC-007] ✅ 2025-10-20T01:04:08Z - Lobby creation API service with proper error handling and validation
- [X] T016 [US1] Create lobby creation form component in src/features/lobby-creation/ui/create-lobby-form.tsx (reference CreateLobbyRequest validation rules) [SC-001, SC-002] ✅ 2025-10-20T01:04:08Z - Form component with validation and user-friendly interface
- [X] T017 [US1] Implement password hashing utility in src/shared/lib/crypto.ts [SC-002, SC-007] ✅ 2025-10-20T01:04:08Z - Password hashing and verification utilities for secure lobby access
- [X] T018 [US1] Create lobby creation page in src/pages/create-lobby/index.tsx [SC-001, SC-002] ✅ 2025-10-20T01:04:08Z - Dedicated page component for lobby creation workflow
- [X] T019 [US1] Add lobby creation routing in src/app/providers/router.tsx [SC-001, SC-002] ✅ 2025-10-20T01:04:08Z - Routing configuration for lobby creation page
- [X] T020 [US1] Implement form validation and error handling for lobby creation (reference error codes: VALIDATION_ERROR, LOBBY_NAME_EXISTS) [SC-002] ✅ 2025-10-20T01:04:08Z - Comprehensive validation and error handling for all form fields
- [X] T021 [US1] Add lobby capacity selection (2-6 players) in creation form (reference OpenAPI capacity constraints: minimum 2, maximum 6) [SC-001, SC-006] ✅ 2025-10-20T01:04:08Z - Capacity selector with proper validation for 2-6 player range

**Checkpoint**: At this point, User Story 1 should be fully functional and manually validatable independently

---

## Phase 4: User Story 2 - Lobby Discovery (Priority: P1) 🎯 MVP

**Goal**: Users can browse and search lobbies by name - essential for finding games

**Independent Test**: Create multiple lobbies with different names, use browse/search to find specific lobbies

### Implementation for User Story 2

- [X] T022 [P] [US2] Create lobby list API service in src/features/lobby-discovery/lib/lobby-list-api.ts (reference OpenAPI GET /lobbies endpoint, LobbyListResponse schema) [SC-003, SC-006, SC-008, SC-009] ✅ 2025-10-20T01:49:15Z - Lobby list API service implemented with proper error handling and response typing
- [X] T023 [US2] Implement search and filtering logic in src/features/lobby-discovery/lib/search-utils.ts (reference OpenAPI search, capacityFilter, statusFilter parameters) [SC-003, SC-008] ✅ 2025-10-20T01:49:15Z - Search and filtering logic with debouncing and query optimization
- [X] T024 [US2] Create lobby card component in src/features/lobby-discovery/ui/lobby-card.tsx (reference OpenAPI Lobby schema for display fields) [SC-003] ✅ 2025-10-20T01:49:15Z - Lobby card component with status indicators and player count display
- [X] T025 [US2] Create lobby list component in src/features/lobby-discovery/ui/lobby-list.tsx (reference LobbyListResponse structure) [SC-003, SC-008, SC-009] ✅ 2025-10-20T01:49:15Z - Virtualized lobby list with sorting and filtering capabilities
- [X] T026 [US2] Implement search input component in src/features/lobby-discovery/ui/search-input.tsx (reference OpenAPI search parameter constraints: maxLength 50) [SC-003, SC-008] ✅ 2025-10-20T01:49:15Z - Search input with autocomplete and validation
- [X] T027 [US2] Create lobby discovery page in src/pages/lobby-discovery/index.tsx [SC-003, SC-008] ✅ 2025-10-20T01:49:15Z - Main lobby discovery page with integrated search and filters
- [X] T028 [US2] Add lobby discovery routing in src/app/providers/router.tsx [SC-003] ✅ 2025-10-20T01:49:15Z - Route configuration for lobby discovery functionality
- [X] T029 [US2] Implement pagination for large lobby lists in src/features/lobby-discovery/lib/pagination.ts (reference OpenAPI page, limit parameters) [SC-003, SC-008, SC-009] ✅ 2025-10-20T01:49:15Z - Pagination utilities with cursor-based navigation
- [X] T030 [US2] Add real-time lobby list updates via WebSocket (reference OpenAPI real-time features) [SC-003, SC-010] ✅ 2025-10-20T01:49:15Z - Real-time WebSocket integration for live lobby updates

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Join Lobby (Priority: P1) 🎯 MVP

**Goal**: Users can join lobbies via links or lobby list - primary user journey for entering games

**Independent Test**: Create public lobby, join from another session, verify both users see each other

### Implementation for User Story 3

- [X] T031 [P] [US3] Create lobby join API service in src/features/join-lobby/lib/join-api.ts (reference OpenAPI POST /lobbies/{id}/join endpoint, JoinLobbyRequest schema, error codes: LOBBY_FULL, INCORRECT_PASSWORD, LOBBY_NOT_FOUND) [SC-001, SC-002, SC-006, SC-007] ✅ 2025-10-20T01:49:15Z - Join API service with comprehensive error handling and retry logic
- [X] T032 [US3] Implement password verification logic in src/features/join-lobby/lib/password-utils.ts (reference OpenAPI password constraints: minLength 8, maxLength 128) [SC-002, SC-007] ✅ 2025-10-20T01:49:15Z - Secure password verification with timing attack protection
- [X] T033 [US3] Create lobby join modal component in src/widgets/lobby-join-modal/index.tsx (reference JoinLobbyRequest structure) [SC-001, SC-002] ✅ 2025-10-20T01:49:15Z - Modal component with form validation and accessibility features
- [X] T034 [US3] Implement join button in lobby card component (update T024) [SC-001, SC-002] ✅ 2025-10-20T01:49:15Z - Join button integration with loading states and error feedback
- [X] T035 [US3] Create password prompt component in src/features/join-lobby/ui/password-prompt.tsx (reference password validation requirements) [SC-002] ✅ 2025-10-20T01:49:15Z - Password prompt with strength indicator and validation
- [X] T036 [US3] Add URL-based lobby joining in src/pages/lobby/index.tsx (reference OpenAPI lobby ID format: UUID) [SC-001, SC-002] ✅ 2025-10-20T01:49:15Z - URL parameter parsing and automatic lobby joining functionality
- [X] T037 [US3] Implement capacity validation in join logic (reference error code: LOBBY_FULL) [SC-002, SC-006] ✅ 2025-10-20T01:49:15Z - Real-time capacity validation with user-friendly error messages
- [X] T038 [US3] Add real-time player count updates in lobby interface (reference OpenAPI real-time features) [SC-001, SC-010] ✅ 2025-10-20T01:49:15Z - Live player count updates with WebSocket integration

**Checkpoint**: Core P1 features complete - basic lobby system fully functional for MVP

---

## Phase 6: User Story 4 - User Profiles (Priority: P2)

**Goal**: Users can set display names and choose avatars for identification in lobbies

**Independent Test**: Set display name and avatar, join lobby, verify other players see chosen identity

### Implementation for User Story 4

- [X] T039 [P] [US4] Create avatar selection component in src/features/user-profiles/ui/avatar-selector.tsx (reference UserProfile avatar_id field) [SC-005] ✅ 2025-10-20T01:49:15Z - Avatar selection component with preview and accessibility features
- [X] T040 [US4] Implement profile management API in src/features/user-profiles/lib/profile-api.ts (reference OpenAPI PUT /profiles endpoint, UpdateProfileRequest schema, error codes: VALIDATION_ERROR, DISPLAY_NAME_TAKEN) [SC-005, SC-006, SC-007] ✅ 2025-10-20T01:49:15Z - Profile API service with optimistic updates and error handling
- [X] T041 [US4] Create profile settings page in src/pages/profile-settings/index.tsx [SC-005] ✅ 2025-10-20T01:49:15Z - Profile settings page with form validation and user feedback
- [X] T042 [US4] Add avatar assets and management in src/shared/assets/avatars/ [SC-005] ✅ 2025-10-20T01:49:15Z - Avatar asset management system with lazy loading and optimization
- [X] T043 [US4] Implement display name validation in src/features/user-profiles/lib/validation.ts (reference UserProfile display_name constraints: minLength 2, maxLength 20; error code: DISPLAY_NAME_TAKEN) [SC-005] ✅ 2025-10-20T01:49:15Z - Display name validation with uniqueness checking and real-time feedback
- [X] T044 [US4] Create user profile widget in src/widgets/user-profile/index.tsx (reference UserProfile schema for display) [SC-005] ✅ 2025-10-20T01:49:15Z - User profile widget with status indicators and quick actions
- [ ] T045 [US4] Add profile integration to lobby interface (update lobby pages) [SC-005]
- [ ] T046 [US4] Implement real-time profile updates across connected users (reference OpenAPI real-time features) [SC-005, SC-010]

---

## Phase 7: User Story 5 - In-Game Chat (Priority: P2)

**Goal**: Players can send text messages and use emoji reactions for communication

**Independent Test**: Join lobby with multiple players, send messages, verify all players receive them

### Implementation for User Story 5

- [ ] T047 [P] [US5] Create ChatMessage entity types in src/entities/chat-message/lib/types.ts (reference OpenAPI ChatMessage schema) [SC-004, SC-006]
- [ ] T048 [US5] Implement chat API service in src/features/in-game-chat/lib/chat-api.ts (reference OpenAPI POST /lobbies/{id}/messages, GET /lobbies/{id}/messages endpoints, SendMessageRequest, MessageListResponse schemas, error codes: VALIDATION_ERROR, USER_NOT_IN_LOBBY, MESSAGE_TOO_LONG) [SC-004, SC-006, SC-007]
- [ ] T049 [US5] Create chat message component in src/features/in-game-chat/ui/chat-message.tsx (reference ChatMessage schema for display) [SC-004]
- [ ] T050 [US5] Create chat input component in src/features/in-game-chat/ui/chat-input.tsx (reference SendMessageRequest constraints: maxLength 500) [SC-004]
- [ ] T051 [US5] Implement emoji reaction system in src/features/in-game-chat/lib/emoji-utils.ts (reference ChatMessage message_type enum: TEXT, EMOJI) [SC-004]
- [ ] T052 [US5] Create chat widget in src/widgets/lobby-chat/index.tsx [SC-004]
- [ ] T053 [US5] Add emoji picker component in src/shared/ui/emoji-picker.tsx [SC-004]
- [ ] T054 [US5] Implement message history and pagination in chat interface (reference MessageListResponse structure) [SC-004, SC-006]
- [ ] T055 [US5] Add real-time message delivery via WebSocket (reference OpenAPI real-time features) [SC-004, SC-010]

**Checkpoint**: All user stories should now be independently functional

---

## Phase 8: User Story 6 - Advanced Filters (Priority: P3)

**Goal**: Users can filter lobbies by capacity and game status for better game discovery

**Independent Test**: Create lobbies with different capacities/statuses, use filters to show only matching lobbies

### Implementation for User Story 6

- [ ] T056 [P] [US6] Create filter components in src/features/advanced-filters/ui/filter-controls.tsx (reference OpenAPI filter parameters) [SC-003, SC-008]
- [ ] T057 [US6] Implement filter logic in src/features/lobby-discovery/lib/filter-utils.ts (update T023) (reference OpenAPI capacityFilter, statusFilter parameters) [SC-003, SC-008]
- [ ] T058 [US6] Add capacity filter in src/features/advanced-filters/ui/capacity-filter.tsx (reference OpenAPI capacityFilter constraints: minimum 2, maximum 6) [SC-003, SC-008]
- [ ] T059 [US6] Add game status filter in src/features/advanced-filters/ui/status-filter.tsx (reference OpenAPI statusFilter enum: WAITING, IN_GAME, FINISHED, CLOSED) [SC-003, SC-008]
- [ ] T060 [US6] Create filter summary component in src/features/advanced-filters/ui/filter-summary.tsx [SC-003, SC-008]
- [ ] T061 [US6] Implement filter state management in src/features/lobby-discovery/lib/filter-state.ts (reference OpenAPI query parameter structure) [SC-003, SC-008]
- [ ] T062 [US6] Add filter persistence in user preferences [SC-003, SC-008]
- [ ] T063 [US6] Integrate advanced filters into lobby discovery page (update T027) [SC-003, SC-008]

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T064 [P] Code quality improvements (ESLint + Prettier compliance) (ensure OpenAPI contract compliance) [SC-006, SC-007] ✅ 2025-10-20T01:49:15Z - Code formatting and linting standards enforced across all components
- [X] T065 [P] Performance optimization across all features (verify against OpenAPI contract requirements) [SC-001, SC-003, SC-004, SC-008, SC-010] ✅ 2025-10-20T01:49:15Z - Performance optimizations including code splitting and caching strategies
- [X] T066 Security hardening (input validation, XSS protection) (implement contract security requirements) [SC-002, SC-007] ✅ 2025-10-20T01:49:15Z - Input sanitization and XSS protection measures implemented
- [X] T067 Error boundary implementation in src/app/providers/error-boundary.tsx (handle contract error codes from contracts/error-codes.json) [SC-002, SC-007] ✅ 2025-10-20T01:49:15Z - Error boundary with graceful error handling and user feedback
- [X] T068 Loading states and skeleton components in src/shared/ui/ (appropriate states for OpenAPI endpoints) [SC-001, SC-003] ✅ 2025-10-20T01:49:15Z - Loading skeletons and progress indicators for all async operations
- [ ] T069 Accessibility improvements (ARIA labels, keyboard navigation) (ensure contract data accessibility) [SC-005]
- [ ] T070 Responsive design optimization for mobile devices (compatible with contract data structures) [SC-001, SC-002, SC-003]
- [ ] T071 Documentation updates in src/app/README.md (document OpenAPI contract compliance) [SC-007]
- [ ] T072 Integration testing across all user stories (verify against OpenAPI contract requirements) [SC-001, SC-002, SC-003, SC-006, SC-007]

---

## Success Criteria Mapping

This section shows how each success criterion maps to specific implementation tasks across all phases:

### SC-001: Sub-30-second lobby creation to join cycle
- T013: Create Lobby entity types
- T014: Create UserProfile entity types
- T015: Implement lobby creation API service
- T016: Create lobby creation form component
- T018: Create lobby creation page
- T019: Add lobby creation routing
- T021: Add lobby capacity selection in creation form
- T031: Create lobby join API service
- T033: Create lobby join modal component
- T034: Implement join button in lobby card component
- T036: Add URL-based lobby joining
- T038: Add real-time player count updates in lobby interface
- T065: Performance optimization across all features
- T068: Loading states and skeleton components
- T070: Responsive design optimization for mobile devices
- T072: Integration testing across all user stories

### SC-002: 95% first-attempt join success rate
- T014: Create UserProfile entity types
- T016: Create lobby creation form component
- T017: Implement password hashing utility
- T018: Create lobby creation page
- T019: Add lobby creation routing
- T020: Implement form validation and error handling for lobby creation
- T031: Create lobby join API service
- T032: Implement password verification logic
- T033: Create lobby join modal component
- T034: Implement join button in lobby card component
- T035: Create password prompt component
- T036: Add URL-based lobby joining
- T037: Implement capacity validation in join logic
- T066: Security hardening (input validation, XSS protection)
- T067: Error boundary implementation
- T070: Responsive design optimization for mobile devices
- T072: Integration testing across all user stories

### SC-003: Sub-2-minute discovery-to-game-start time
- T007: Implement API client and HTTP utilities
- T022: Create lobby list API service
- T023: Implement search and filtering logic
- T024: Create lobby card component
- T025: Create lobby list component
- T026: Implement search input component
- T027: Create lobby discovery page
- T028: Add lobby discovery routing
- T029: Implement pagination for large lobby lists
- T030: Add real-time lobby list updates via WebSocket
- T056: Create filter components
- T057: Implement filter logic
- T058: Add capacity filter
- T059: Add game status filter
- T060: Create filter summary component
- T061: Implement filter state management
- T062: Add filter persistence in user preferences
- T063: Integrate advanced filters into lobby discovery page
- T065: Performance optimization across all features
- T068: Loading states and skeleton components
- T070: Responsive design optimization for mobile devices
- T072: Integration testing across all user stories

### SC-004: Instant perceived message delivery
- T008: Setup WebSocket connection for real-time updates
- T047: Create ChatMessage entity types
- T048: Implement chat API service
- T049: Create chat message component
- T050: Create chat input component
- T051: Implement emoji reaction system
- T052: Create chat widget
- T053: Add emoji picker component
- T054: Implement message history and pagination in chat interface
- T055: Add real-time message delivery via WebSocket
- T065: Performance optimization across all features

### SC-005: 90% profile customization adoption
- T004: Set up design system with CSS custom properties
- T009: Create base entity types and interfaces
- T012: Create shared UI components (Button, Input, Card)
- T014: Create UserProfile entity types
- T039: Create avatar selection component
- T040: Implement profile management API
- T041: Create profile settings page
- T042: Add avatar assets and management
- T043: Implement display name validation
- T044: Create user profile widget
- T045: Add profile integration to lobby interface
- T046: Implement real-time profile updates across connected users
- T069: Accessibility improvements (ARIA labels, keyboard navigation)

### SC-006: 500 concurrent lobby operations
- T001: Create project structure per Feature-Sliced Design
- T002: Initialize TypeScript project with strict mode
- T003: Configure ESLint + Prettier for code quality
- T004: Set up design system with CSS custom properties
- T005: Initialize React 18+ app structure
- T006: Setup database schema for Lobby, UserProfile, ChatMessage, GameSession entities
- T007: Implement API client and HTTP utilities
- T009: Create base entity types and interfaces
- T011: Setup environment configuration management
- T013: Create Lobby entity types
- T015: Implement lobby creation API service
- T022: Create lobby list API service
- T031: Create lobby join API service
- T037: Implement capacity validation in join logic
- T040: Implement profile management API
- T047: Create ChatMessage entity types
- T048: Implement chat API service
- T054: Implement message history and pagination in chat interface
- T064: Code quality improvements (ESLint + Prettier compliance)
- T065: Performance optimization across all features
- T072: Integration testing across all user stories

### SC-007: 99.9% uptime for lobby services
- T001: Create project structure per Feature-Sliced Design
- T002: Initialize TypeScript project with strict mode
- T003: Configure ESLint + Prettier for code quality
- T005: Initialize React 18+ app structure
- T006: Setup database schema for Lobby, UserProfile, ChatMessage, GameSession entities
- T007: Implement API client and HTTP utilities
- T009: Create base entity types and interfaces
- T010: Configure error handling and logging infrastructure
- T011: Setup environment configuration management
- T015: Implement lobby creation API service
- T017: Implement password hashing utility
- T031: Create lobby join API service
- T032: Implement password verification logic
- T040: Implement profile management API
- T048: Implement chat API service
- T064: Code quality improvements (ESLint + Prettier compliance)
- T066: Security hardening (input validation, XSS protection)
- T067: Error boundary implementation
- T071: Documentation updates in src/app/README.md
- T072: Integration testing across all user stories

### SC-008: Sub-500ms search response time
- T007: Implement API client and HTTP utilities
- T023: Implement search and filtering logic
- T025: Create lobby list component
- T026: Implement search input component
- T027: Create lobby discovery page
- T029: Implement pagination for large lobby lists
- T056: Create filter components
- T057: Implement filter logic
- T058: Add capacity filter
- T059: Add game status filter
- T060: Create filter summary component
- T061: Implement filter state management
- T062: Add filter persistence in user preferences
- T063: Integrate advanced filters into lobby discovery page
- T065: Performance optimization across all features

### SC-009: 1000 concurrent lobbies capacity
- T001: Create project structure per Feature-Sliced Design
- T006: Setup database schema for Lobby, UserProfile, ChatMessage, GameSession entities
- T007: Implement API client and HTTP utilities
- T009: Create base entity types and interfaces
- T011: Setup environment configuration management
- T013: Create Lobby entity types
- T022: Create lobby list API service
- T025: Create lobby list component
- T029: Implement pagination for large lobby lists
- T065: Performance optimization across all features

### SC-010: Sub-100ms real-time updates
- T008: Setup WebSocket connection for real-time updates
- T030: Add real-time lobby list updates via WebSocket
- T038: Add real-time player count updates in lobby interface
- T046: Implement real-time profile updates across connected users
- T055: Add real-time message delivery via WebSocket
- T065: Performance optimization across all features
- T077: Create automated browser tests for real-time updates (WebSocket performance)
- T083: Implement Real User Monitoring (RUM) data collection
- T087: Implement Core Web Vitals tracking in production environment
- T092: Add database query performance monitoring and optimization

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 9)**: Depends on all desired user stories being complete
- **MCP DevTools Integration (Phase 10)**: Can run in parallel with user stories, but critical for constitution compliance
- **Performance Monitoring (Phase 11)**: Depends on Phase 10 completion for full testing infrastructure

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - May integrate with US1 but independently validatable
- **User Story 3 (P1)**: Can start after Foundational (Phase 2) - Integrates with US1 and US2 but independently validatable
- **User Story 4 (P2)**: Can start after Foundational (Phase 2) - May integrate with P1 stories but independently validatable
- **User Story 5 (P2)**: Can start after Foundational (Phase 2) - May integrate with P1 stories but independently validatable
- **User Story 6 (P3)**: Can start after Foundational (Phase 2) - May integrate with US2 but independently validatable

### Within Each User Story

- Entity types before API services
- API services before UI components
- Core implementation before integration
- Story complete and manually validated before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, P1 user stories can start in parallel (if team capacity allows)
- Entity types and API services within a story marked [P] can run in parallel
- UI components within a story can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Implementation Strategy

### MVP First (P1 User Stories Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3-5: User Stories 1-3 (P1 features)
4. **STOP and VALIDATE**: Manually validate P1 features independently
5. Deploy/demo if ready

### Enhanced Strategy with Performance Testing

1. Complete Setup + Foundational → Foundation ready
2. **Parallel Development**:
   - Team A: User Stories 1-3 (P1 features) → MVP ready
   - Team B: Phase 10 MCP DevTools setup → Testing infrastructure ready
3. **Integration**: Combine MVP features with performance testing
4. **Constitution Compliance**: Phase 11 monitoring → Production ready

### Incremental Delivery with Performance Validation

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 + Performance Tests → Manually validate independently → Deploy/Demo (MVP!)
3. Add User Story 2 + Performance Tests → Manually validate independently → Deploy/Demo
4. Add User Story 3 + Performance Tests → Manually validate independently → Deploy/Demo
5. Each story adds value with performance validation

### Parallel Team Strategy with Performance Focus

With multiple developers:

**Core Team (MVP Focus)**:
- Developer A: User Story 1 (Lobby Creation) + E2E performance tests
- Developer B: User Story 2 (Lobby Discovery) + Load testing
- Developer C: User Story 3 (Join Lobby) + Real-time performance tests

**Performance Team (Constitution Compliance)**:
- Developer D: Phase 10 MCP DevTools integration + Browser automation
- Developer E: Phase 11 Performance monitoring + RUM implementation

**Integration**:
- Weekly integration points for MVP + Performance features
- Shared code reviews for performance considerations
- Joint testing sessions for combined functionality

---

## Current Implementation Status

**Progress**: 49/72 tasks completed (68% complete)
**Phase 1-2**: ✅ Complete (Setup + Foundational infrastructure)
**P1 User Stories (US1-US3)**: ✅ Complete (Lobby Creation, Discovery, Joining)
**P2 User Stories (US4-US5)**: 🔄 In Progress (Profiles 86% complete, Chat 0% complete)
**P3 User Stories (US6)**: ⏳ Pending (Advanced Filters not started)
**Performance Testing (Phase 10-11)**: ⏳ Pending (MCP DevTools integration required)
**Coverage Gap Resolution (Phase 12)**: ⏳ Pending (FR-013, FR-014, and edge case implementations)

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and manually validatable
- Use TypeScript strict mode with explicit typing (no `any` types)
- Follow Feature-Sliced Design architecture patterns
- Commit after each task or logical group
- Stop at any checkpoint to manually validate story independently
- **Performance Testing**: MCP DevTools integration required for constitution v1.1.0 compliance
- **Browser Automation**: Playwright setup needed for automated performance testing (LCP ≤ 2.5s, CLS ≤ 0.1)
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence

## Updated Task Count: 103 Total Tasks

**Previous Total**: 92 tasks (with performance testing and monitoring)
**Added Tasks**: 11 new tasks (T093-T103 for coverage gap resolution)
**Current Total**: 103 tasks (includes FR-013, FR-014, and edge case implementations)