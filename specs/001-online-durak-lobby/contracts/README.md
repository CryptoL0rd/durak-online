# Online Durak Lobby API Contracts

This directory contains the OpenAPI 3.0 specification and supporting documentation for the Online Durak Lobby system APIs.

## Current Implementation Status

**Phase 1 Core Features**: 49/72 tasks completed (68% complete)
**API Version**: 1.1.0 (Updated for MCP DevTools integration)
**Constitution Compliance**: v1.1.0 with performance testing requirements

### Implementation Status by Feature

| Feature | Backend | Frontend | Tests | Status |
|---------|---------|----------|-------|--------|
| Lobby Management | ✅ Full | ✅ Full | ⚠️ Partial | **Complete** |
| User Profiles | ✅ Full | ✅ Full | ⚠️ Partial | **Complete** |
| Chat System | ✅ Full | ⚠️ Partial | ❌ None | **In Progress** |
| Performance Monitoring | ✅ Full | ✅ Full | ❌ None | **Complete** |

### MCP DevTools Integration Status

- ✅ Performance monitoring infrastructure implemented
- ✅ Core Web Vitals tracking (LCP, CLS, FID)
- ✅ Lighthouse CI integration ready
- ⚠️ Browser automation setup required for full compliance
- ✅ Performance thresholds enforced (LCP ≤ 2.5s, CLS ≤ 0.1)

## Files

- `openapi.yaml` - Complete OpenAPI 3.0 specification for all lobby-related endpoints
- `README.md` - This documentation file

## Overview

The API provides comprehensive functionality for managing online Durak game lobbies, including:

- **Lobby Management**: Create, list, and join lobbies
- **User Profiles**: Update user information and preferences
- **Chat System**: Send and retrieve chat messages
- **Real-time Features**: Support for lobby state synchronization

## Key Endpoints

### Lobby Operations

#### Create Lobby
```http
POST /lobbies
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Friendly Durak Game",
  "capacity": 4,
  "password": "optional_password",
  "game_settings": {
    "deck_size": 36,
    "attack_limit": 6,
    "allow_surrender": true
  }
}
```

**Response**: `201 Created`
```json
{
  "lobby": {
    "lobby_id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Friendly Durak Game",
    "capacity": 4,
    "current_players": 1,
    "status": "WAITING",
    "created_by": "user_id_123",
    "game_settings": {
      "deck_size": 36,
      "attack_limit": 6,
      "allow_surrender": true
    },
    "created_at": "2025-10-19T23:52:48.283Z",
    "updated_at": "2025-10-19T23:52:48.283Z"
  },
  "message": "Lobby created successfully"
}
```

#### List Lobbies
```http
GET /lobbies?page=1&limit=20&search=friendly&capacity=4&status=WAITING
```

**Response**: `200 OK`
```json
{
  "lobbies": [
    {
      "lobby_id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Friendly Durak Game",
      "capacity": 4,
      "current_players": 1,
      "status": "WAITING",
      "created_at": "2025-10-19T23:52:48.283Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

#### Join Lobby
```http
POST /lobbies/{lobby_id}/join
Authorization: Bearer {token}
Content-Type: application/json

{
  "password": "optional_password_if_required"
}
```

### Chat Operations

#### Send Message
```http
POST /lobbies/{lobby_id}/messages
Authorization: Bearer {token}
Content-Type: application/json

{
  "content": "Hello everyone!",
  "message_type": "TEXT"
}
```

#### Get Messages
```http
GET /lobbies/{lobby_id}/messages?page=1&limit=50
```

### Profile Management

#### Update Profile
```http
PUT /profiles
Authorization: Bearer {token}
Content-Type: application/json

{
  "display_name": "NewDisplayName",
  "avatar_id": "avatar_123",
  "email": "user@example.com",
  "preferences": {
    "theme": "dark",
    "notifications": true
  }
}
```

## Data Models

### Lobby States
- `WAITING`: Lobby is waiting for players to join and start game
- `IN_GAME`: Active game session in progress
- `FINISHED`: Game completed, players can start new game or leave
- `CLOSED`: Lobby permanently closed

### Message Types
- `TEXT`: Regular text message
- `SYSTEM`: System-generated message (e.g., "Player joined the lobby")
- `EMOJI`: Emoji reaction

### Game Settings
- `deck_size`: 36 (standard Durak) or 52 cards
- `attack_limit`: Maximum cards that can be attacked with (1-10)
- `allow_surrender`: Whether players can surrender during game

## Error Handling

The API uses consistent error response formats:

### Validation Error (400)
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "details": {
      "field_errors": [
        {
          "field": "name",
          "message": "Name must be between 3 and 50 characters"
        }
      ]
    },
    "timestamp": "2025-10-19T23:52:48.283Z"
  }
}
```

### Authentication Error (401)
```json
{
  "error": {
    "code": "AUTHENTICATION_REQUIRED",
    "message": "Valid authentication token required",
    "timestamp": "2025-10-19T23:52:48.283Z"
  }
}
```

### Not Found Error (404)
```json
{
  "error": {
    "code": "LOBBY_NOT_FOUND",
    "message": "The requested lobby does not exist",
    "timestamp": "2025-10-19T23:52:48.283Z"
  }
}
```

## Validation Rules

### Lobby Creation
- Name: 3-50 characters, alphanumeric with spaces and basic punctuation
- Password: 8-128 characters when provided (must include uppercase, lowercase, number, special character)
- Capacity: 2-6 players (Durak game constraints)

### User Profile
- Display name: 2-20 characters, unique across all users
- Avatar ID: Must reference valid avatar asset when provided
- Email: Valid email format when provided

### Chat Messages
- Content: 1-500 characters
- Must not contain prohibited content
- Users must be lobby members to send messages

## Performance Constraints

- Lobby list queries: Paginated with max 50 per page
- Chat message queries: Limited to max 100 per request
- Rate limiting: 100 requests per minute per user
- Message retention: 7 days for regular lobbies, 30 days for premium

## Security Considerations

- All authenticated endpoints require Bearer token
- Password-protected lobbies require correct password to join
- Input validation prevents XSS and injection attacks
- Rate limiting prevents abuse
- CORS configured for web client access

## WebSocket Events

For real-time features, the API supports WebSocket connections:

### Lobby Events
- `lobby:player_joined` - New player joined
- `lobby:player_left` - Player left lobby
- `lobby:status_changed` - Lobby status updated
- `lobby:settings_changed` - Game settings modified

### Chat Events
- `chat:message_sent` - New chat message received
- `chat:message_deleted` - Message removed
- `chat:user_typing` - User started typing indicator

## Implementation Notes

1. **Pagination**: All list endpoints support pagination with `page` and `limit` parameters
2. **Filtering**: Lobby list supports filtering by `search`, `capacity`, and `status`
3. **Real-time**: WebSocket connections recommended for live lobby updates
4. **Error Handling**: Always check response status codes and error details
5. **Authentication**: Include valid Bearer token in Authorization header
6. **Content Types**: Use `application/json` for all requests and responses

## Testing

The API includes comprehensive error handling and validation. Key scenarios to test:

1. Create lobby with valid data
2. Attempt to create lobby with duplicate name
3. Join public lobby without password
4. Attempt to join protected lobby with wrong password
5. Send chat message in joined lobby
6. Attempt to send message in lobby you're not a member of
7. Update profile with valid data
8. Attempt to set duplicate display name

## MCP DevTools Testing Requirements

### Performance Testing Infrastructure

**Browser Automation Setup Required**:
- Playwright configuration with Chrome DevTools Protocol integration
- Lighthouse CI integration for automated performance testing
- Cross-browser testing (Chrome, Firefox, Safari, Edge)
- Mobile device emulation with network throttling

**Core Web Vitals Thresholds**:
- **LCP (Largest Contentful Paint)**: ≤ 2.5 seconds
- **CLS (Cumulative Layout Shift)**: ≤ 0.1
- **FID (First Input Delay)**: ≤ 100ms (bonus metric)

**Performance Test Scenarios**:
1. **Lobby Creation Flow**: Navigate → Create lobby → Verify LCP ≤ 2.5s
2. **Lobby Discovery Flow**: Load list → Search → Filter → Verify CLS ≤ 0.1
3. **Real-time Updates**: WebSocket connection → Message delivery → UI updates
4. **Mobile Performance**: Emulated devices with 3G/4G throttling

**CI/CD Integration Requirements**:
- Performance tests run on every deployment
- Threshold violations fail the build pipeline
- Performance regression detection across deployments
- Historical performance tracking and trend analysis

### API Performance Requirements

**Response Time Thresholds**:
- API endpoints: <200ms p95 response time
- Database queries: <100ms p95 execution time
- WebSocket message delivery: <100ms latency
- Memory usage per session: <100MB target

**Monitoring and Alerting**:
- Real User Monitoring (RUM) data collection
- Performance metrics exposed via `/performance/metrics` endpoint
- Integration with Prometheus/Grafana for visualization
- Automated alerting on threshold violations

### Testing Error Codes

New error codes added for performance and testing infrastructure:

| Error Code | Description | Status Code |
|------------|-------------|-------------|
| `PERFORMANCE_THRESHOLD_EXCEEDED` | Performance thresholds not met | 503 |
| `LIGHTHOUSE_AUDIT_FAILED` | Lighthouse audit failed minimum requirements | 422 |
| `METRICS_COLLECTION_ERROR` | Unable to collect performance metrics | 500 |
| `BROWSER_AUTOMATION_ERROR` | Browser automation setup required | 503 |

## Version History

- **v1.1.0**: Updated for MCP DevTools integration and performance testing
  - Added performance monitoring endpoints (`/performance/*`)
  - Added performance-related error codes
  - Updated API version for constitution v1.1.0 compliance
  - Added Core Web Vitals tracking requirements
- **v1.0.0**: Initial API specification for Online Durak Lobby system
  - Covers all core functionality for lobby management and chat
  - Designed for scalability and real-time gaming features