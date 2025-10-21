# Durak Online API Examples

## 🔐 Authentication

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: your-csrf-token" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "user_id": "123e4567-e89b-12d3-a456-426614174000",
      "display_name": "PlayerOne",
      "avatar_id": "avatar_001"
    }
  }
}
```

### Register
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: your-csrf-token" \
  -d '{
    "email": "newuser@example.com",
    "password": "securepassword123",
    "display_name": "NewPlayer"
  }'
```

## 🎮 Lobby Management

### Create Lobby
```bash
curl -X POST http://localhost:3001/api/lobbies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "X-CSRF-Token: your-csrf-token" \
  -d '{
    "name": "Epic Durak Battle",
    "capacity": 4,
    "password": "secret123",
    "game_settings": {
      "deck_size": 36,
      "attack_limit": 6,
      "allow_surrender": true
    }
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "lobby": {
      "lobby_id": "987fcdeb-51a2-43d7-8f91-123456789abc",
      "name": "Epic Durak Battle",
      "capacity": 4,
      "current_players": 1,
      "status": "WAITING",
      "created_by": "123e4567-e89b-12d3-a456-426614174000",
      "game_settings": {
        "deck_size": 36,
        "attack_limit": 6,
        "allow_surrender": true
      },
      "created_at": "2024-01-01T12:00:00Z",
      "updated_at": "2024-01-01T12:00:00Z"
    },
    "message": "Lobby created successfully"
  }
}
```

### List Lobbies
```bash
curl "http://localhost:3001/api/lobbies?page=1&limit=20&search=epic&capacity=4&status=WAITING" \
  -H "Authorization: Bearer your-jwt-token"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "lobbies": [
      {
        "lobby_id": "987fcdeb-51a2-43d7-8f91-123456789abc",
        "name": "Epic Durak Battle",
        "capacity": 4,
        "current_players": 2,
        "status": "WAITING",
        "created_by": "123e4567-e89b-12d3-a456-426614174000",
        "created_at": "2024-01-01T12:00:00Z",
        "updated_at": "2024-01-01T12:05:00Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 20
  }
}
```

### Join Lobby
```bash
curl -X POST http://localhost:3001/api/lobbies/987fcdeb-51a2-43d7-8f91-123456789abc/join \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token" \
  -d '{
    "password": "secret123"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "lobby": {
      "lobby_id": "987fcdeb-51a2-43d7-8f91-123456789abc",
      "name": "Epic Durak Battle",
      "capacity": 4,
      "current_players": 3,
      "status": "WAITING",
      "created_by": "123e4567-e89b-12d3-a456-426614174000",
      "created_at": "2024-01-01T12:00:00Z",
      "updated_at": "2024-01-01T12:10:00Z"
    },
    "message": "Successfully joined the lobby"
  }
}
```

## 💬 Chat System

### Send Message
```bash
curl -X POST http://localhost:3001/api/lobbies/987fcdeb-51a2-43d7-8f91-123456789abc/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token" \
  -d '{
    "content": "Hello everyone! Ready for an epic game?",
    "message_type": "TEXT"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": {
      "message_id": "456e7890-e12c-34d5-a678-901234567def",
      "content": "Hello everyone! Ready for an epic game?",
      "timestamp": "2024-01-01T12:10:00Z",
      "sender_id": "123e4567-e89b-12d3-a456-426614174000",
      "lobby_id": "987fcdeb-51a2-43d7-8f91-123456789abc",
      "message_type": "TEXT",
      "is_deleted": false
    }
  }
}
```

### Get Messages
```bash
curl "http://localhost:3001/api/lobbies/987fcdeb-51a2-43d7-8f91-123456789abc/messages?page=1&limit=50" \
  -H "Authorization: Bearer your-jwt-token"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "message_id": "456e7890-e12c-34d5-a678-901234567def",
        "content": "Hello everyone! Ready for an epic game?",
        "timestamp": "2024-01-01T12:10:00Z",
        "sender_id": "123e4567-e89b-12d3-a456-426614174000",
        "lobby_id": "987fcdeb-51a2-43d7-8f91-123456789abc",
        "message_type": "TEXT",
        "is_deleted": false
      }
    ],
    "total": 1,
    "has_more": false
  }
}
```

## 👤 Profile Management

### Update Profile
```bash
curl -X PUT http://localhost:3001/api/profiles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token" \
  -d '{
    "display_name": "ProPlayer",
    "avatar_id": "avatar_002",
    "preferences": {
      "theme": "dark",
      "sound_enabled": true,
      "notifications_enabled": true
    }
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "profile": {
      "user_id": "123e4567-e89b-12d3-a456-426614174000",
      "display_name": "ProPlayer",
      "avatar_id": "avatar_002",
      "email": "user@example.com",
      "created_at": "2024-01-01T10:00:00Z",
      "last_seen": "2024-01-01T12:15:00Z",
      "is_online": true,
      "preferences": {
        "theme": "dark",
        "sound_enabled": true,
        "notifications_enabled": true
      }
    },
    "message": "Profile updated successfully"
  }
}
```

## 🔧 Advanced Usage

### WebSocket Integration

Connect to game WebSocket for real-time updates:

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3001', {
  auth: {
    token: 'your-jwt-token'
  }
});

// Join lobby for real-time updates
socket.emit('join_lobby', { lobbyId: '987fcdeb-51a2-43d7-8f91-123456789abc' });

// Listen for game state changes
socket.on('game_state_update', (gameState) => {
  console.log('Game state updated:', gameState);
});

// Listen for new chat messages
socket.on('new_message', (message) => {
  console.log('New message:', message);
});

// Send game action
socket.emit('game_action', {
  type: 'PLAY_CARD',
  cardId: 'card_123',
  targetPlayerId: 'player_456'
});
```

### React Query Integration

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../shared/api/apiClient';

// Fetch lobbies
function useLobbies(filters = {}) {
  return useQuery({
    queryKey: ['lobbies', filters],
    queryFn: () => apiClient.get('/lobbies', { params: filters }),
    staleTime: 30000, // 30 seconds
  });
}

// Create lobby mutation
function useCreateLobby() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lobbyData) => apiClient.post('/lobbies', lobbyData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lobbies'] });
    },
  });
}
```

### Error Handling

```typescript
import { apiClient } from '../shared/api/apiClient';

// Handle API errors gracefully
try {
  const response = await apiClient.get('/lobbies');

  if (response.success) {
    console.log('Lobbies:', response.data);
  } else {
    console.error('API Error:', response.error);
  }
} catch (error) {
  console.error('Network Error:', error);
}
```

## 🚨 Error Codes

| Code | Description |
|------|-------------|
| `VALIDATION_ERROR` | Request data validation failed |
| `AUTHENTICATION_ERROR` | Invalid or missing authentication |
| `AUTHORIZATION_ERROR` | User lacks permission for operation |
| `LOBBY_NOT_FOUND` | Specified lobby does not exist |
| `LOBBY_FULL` | Lobby has reached maximum capacity |
| `INVALID_GAME_STATE` | Game state doesn't allow this action |
| `RATE_LIMIT_EXCEEDED` | Too many requests, please slow down |

## 🔒 Security Headers

The API implements comprehensive security headers:

- `Content-Security-Policy`: Prevents XSS attacks
- `Strict-Transport-Security`: Enforces HTTPS
- `X-Frame-Options`: Prevents clickjacking
- `X-Content-Type-Options`: Prevents MIME sniffing
- `Referrer-Policy`: Controls referrer information

## 📊 Rate Limiting

- **Authentication endpoints**: 5 requests per 15 minutes
- **General API endpoints**: 100 requests per 15 minutes
- **Game actions**: 30 actions per minute

Rate limit headers included in responses:
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: When rate limit resets (Unix timestamp)

## 🧪 Testing Examples

### Postman Collection

Import this JSON for ready-to-use API testing:

```json
{
  "info": {
    "name": "Durak Online API",
    "description": "Complete API collection for Durak Online"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{jwt_token}}",
        "type": "string"
      }
    ]
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3001"
    }
  ]
}
```

### Automated Testing

```javascript
const axios = require('axios');

// Test lobby creation
async function testLobbyCreation() {
  try {
    const response = await axios.post('http://localhost:3001/api/lobbies', {
      name: 'Test Lobby',
      capacity: 4
    }, {
      headers: {
        'Authorization': 'Bearer ' + token,
        'X-CSRF-Token': csrfToken
      }
    });

    console.log('Lobby created:', response.data);
    return response.data.lobby.lobby_id;
  } catch (error) {
    console.error('Test failed:', error.response.data);
  }
}
```

---

## 📚 Related Documentation

- [OpenAPI Specification](specs/001-online-durak-lobby/contracts/openapi.yaml)
- [Developer Guide](DEVELOPER_GUIDE.md)
- [Error Codes Reference](specs/001-online-durak-lobby/contracts/error-codes.json)