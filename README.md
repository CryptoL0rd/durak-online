# Durak Online 🎮

A modern, real-time online multiplayer card game built with React, TypeScript, Node.js, and Socket.io. Play the classic Russian card game Durak with friends and players from around the world.

![Durak Online Screenshot](https://via.placeholder.com/800x400/2563eb/ffffff?text=Durak+Online)

## ✨ Features

### 🎯 Core Gameplay
- **Classic Durak Rules**: Traditional Russian card game with 36-card deck
- **Real-time Multiplayer**: Live gameplay with up to 6 players per lobby
- **Multiple Game Modes**: Support for different Durak variants and house rules
- **Spectator Mode**: Watch ongoing games as a spectator

### 🚀 Technical Features
- **Modern React Architecture**: Built with React 18+, TypeScript, and modern hooks
- **Real-time Communication**: WebSocket integration for instant game updates
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Performance Optimized**: Advanced React optimization techniques and bundle analysis
- **Comprehensive Security**: CSRF protection, rate limiting, input sanitization
- **Error Boundaries**: Robust error handling and user feedback
- **Analytics Integration**: Performance monitoring and user behavior tracking

### 🎨 User Experience
- **Intuitive Interface**: Clean, modern UI with dark/light theme support
- **Real-time Chat**: In-game chat system for player communication
- **Profile Management**: Customizable user profiles and avatars
- **Lobby System**: Create and join game lobbies with custom settings
- **Game History**: Track your games and statistics

## 🛠️ Technology Stack

### Frontend
- **React 18+** - Modern React with concurrent features
- **TypeScript** - Type-safe JavaScript development
- **React Query** - Powerful data fetching and caching
- **Zustand** - Lightweight state management
- **React Router** - Client-side routing
- **Socket.io Client** - Real-time communication
- **Vite** - Fast build tool and development server
- **CSS Modules** - Scoped styling solution

### Backend
- **Node.js 18+** - Modern JavaScript runtime
- **Express.js** - Web application framework
- **TypeScript** - Type-safe server development
- **Socket.io** - Real-time bidirectional communication
- **PostgreSQL** - Robust relational database
- **JWT** - Secure authentication
- **Helmet** - Security headers middleware
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - API protection
- **Input Validation** - Security and data integrity

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- PostgreSQL 14+ installed and running
- Git for version control

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd durak-online
   ```

2. **Install dependencies**
   ```bash
   # Install frontend dependencies
   npm install

   # Install backend dependencies
   cd backend
   npm install
   cd ..
   ```

3. **Environment Configuration**
   ```bash
   # Copy environment template and configure
   cp backend/.env.example backend/.env
   # Edit .env with your database and configuration settings
   ```

4. **Database Setup**
   ```bash
   # Create PostgreSQL database
   createdb durak_online_dev

   # Run database migrations (when available)
   cd backend && npm run db:migrate
   ```

5. **Start Development Servers**
   ```bash
   # Terminal 1: Start the backend server
   cd backend && npm run dev

   # Terminal 2: Start the frontend development server
   npm run dev
   ```

6. **Access the Application**
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:3001
   - **API Documentation**: http://localhost:3001/api-docs

## 📖 Documentation

### 📚 Developer Resources
- **[Developer Guide](docs/DEVELOPER_GUIDE.md)** - Comprehensive development documentation
- **[API Examples](docs/API_EXAMPLES.md)** - API usage examples and testing
- **[OpenAPI Specification](specs/001-online-durak-lobby/contracts/openapi.yaml)** - Complete API reference

### 🏗️ Architecture
- **[System Architecture](docs/ARCHITECTURE.md)** - High-level system design
- **[Database Schema](docs/DATABASE_SCHEMA.md)** - Database design and relationships
- **[Security Overview](docs/SECURITY.md)** - Security measures and implementation

### 🚀 Deployment
- **[Production Deployment](docs/DEPLOYMENT.md)** - Production deployment guide
- **[Docker Setup](docker/)** - Containerization configuration
- **[CI/CD Pipeline](docs/CICD.md)** - Continuous integration and deployment

## 🎮 Game Rules

### Objective
Be the first player to discard all cards from your hand.

### Basic Rules
- **Deck**: 36 cards (6 through Ace)
- **Players**: 2-6 players
- **Attacker**: Player who cannot or will not defend against the previous attack
- **Defender**: Player who must defend against the attack
- **Trump Suit**: Determined by the last card of the deck

### Gameplay
1. **Attacking**: Attackers play cards of the same rank
2. **Defending**: Defender must beat each attacking card with a higher card of the same suit or trump
3. **Taking Cards**: If defender cannot beat a card, they take all cards in the bout
4. **Ending Turn**: When all cards are beaten or taken, play passes to the next player

## 🤝 Contributing

We welcome contributions from the community! Here's how to get started:

### Development Process
1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Make** your changes following our coding standards
4. **Add tests** for new functionality
5. **Run** the test suite: `npm test`
6. **Commit** your changes: `git commit -m 'Add amazing feature'`
7. **Push** to the branch: `git push origin feature/amazing-feature`
8. **Open** a Pull Request

### Code Quality
- **ESLint**: JavaScript/TypeScript linting
- **Prettier**: Code formatting
- **TypeScript**: Strict type checking
- **Jest**: Unit and integration testing
- **Husky**: Git hooks for quality checks

### Community Guidelines
- Be respectful and inclusive
- Use clear, descriptive commit messages
- Write comprehensive tests for new features
- Document public APIs and complex logic
- Follow semantic versioning for releases

## 📋 Project Structure

```
durak-online/
├── docs/                    # Documentation
│   ├── DEVELOPER_GUIDE.md  # Development guide
│   ├── API_EXAMPLES.md     # API usage examples
│   └── ARCHITECTURE.md     # System architecture
├── specs/                   # Specifications and contracts
│   └── 001-online-durak-lobby/
│       ├── contracts/       # API contracts
│       ├── checklists/      # Quality checklists
│       └── *.md            # Feature specifications
├── src/                     # Frontend source code
│   ├── app/                # Application shell
│   ├── entities/           # Business logic entities
│   ├── features/           # Feature modules
│   ├── shared/             # Shared utilities
│   ├── widgets/            # Complex UI components
│   └── pages/              # Page components
├── backend/                # Backend source code
│   ├── src/
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   ├── controllers/    # Request handlers
│   │   ├── services/       # Business logic
│   │   └── types/          # TypeScript definitions
│   └── tests/              # Backend tests
├── tests/                  # Frontend tests
├── docker/                 # Docker configuration
└── .github/               # GitHub workflows and templates
```

## 🔒 Security

We take security seriously and implement multiple layers of protection:

- **Input Validation**: All inputs are validated and sanitized
- **CSRF Protection**: State-changing operations require CSRF tokens
- **Rate Limiting**: API endpoints are protected against abuse
- **SQL Injection Prevention**: Parameterized queries and input sanitization
- **XSS Protection**: Content Security Policy and input encoding
- **Secure Headers**: Helmet.js security headers
- **JWT Authentication**: Secure token-based authentication

## 📊 Performance

Performance is a core focus of our application:

- **Bundle Optimization**: Code splitting and lazy loading
- **React Optimization**: Memoization and efficient re-rendering
- **Database Optimization**: Query optimization and caching
- **CDN Integration**: Static asset delivery optimization
- **Monitoring**: Real-time performance tracking and analytics

## 🌍 Internationalization

The application supports multiple languages and regions:

- **Multi-language Support**: English, Russian, and more
- **RTL Support**: Right-to-left language compatibility
- **Cultural Adaptation**: Region-specific content and features
- **Timezone Support**: Automatic timezone detection and handling

## 📱 Mobile Support

Optimized for mobile devices with:

- **Responsive Design**: Works on all screen sizes
- **Touch Gestures**: Swipe and tap interactions
- **Mobile-first CSS**: Optimized for mobile performance
- **PWA Features**: Install as a Progressive Web App

## 🔧 API Reference

### Base URL
```
https://api.durak-online.com/v1
```

### Authentication
All API requests require JWT authentication:
```
Authorization: Bearer <your-jwt-token>
```

### Key Endpoints
- `POST /lobbies` - Create new game lobby
- `GET /lobbies` - List and search lobbies
- `POST /lobbies/{id}/join` - Join a lobby
- `GET /lobbies/{id}/messages` - Get chat messages
- `POST /lobbies/{id}/messages` - Send chat message
- `PUT /profiles` - Update user profile

For complete API documentation, see [API Examples](docs/API_EXAMPLES.md) or the [OpenAPI specification](specs/001-online-durak-lobby/contracts/openapi.yaml).

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run specific test file
npm test LobbyList.test.tsx
```

## 🚀 Deployment

### Production Deployment
```bash
# Build for production
npm run build

# Start production server
npm start
```

### Docker Deployment
```bash
# Build Docker image
docker build -t durak-online .

# Run container
docker run -p 3000:3000 -p 3001:3001 durak-online
```

## 📈 Monitoring

We use comprehensive monitoring and analytics:

- **Error Tracking**: Automatic error reporting and tracking
- **Performance Monitoring**: Real-time performance metrics
- **User Analytics**: Feature usage and user behavior tracking
- **Health Checks**: Automated system health monitoring

## 🤝 Support

### Getting Help
- **Documentation**: Check our comprehensive documentation
- **Issues**: Report bugs and request features on GitHub
- **Discussions**: Join community discussions
- **Email**: Contact us for support inquiries

### Community
- **Discord**: Join our developer community
- **Forum**: Participate in discussions and Q&A
- **Twitter**: Follow for updates and announcements
- **YouTube**: Video tutorials and gameplay

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **React Team** for the amazing framework
- **Socket.io** for real-time communication
- **Express.js** for the robust backend framework
- **PostgreSQL** for reliable data storage
- **Open Source Community** for tools and inspiration

---

**Built with ❤️ by the Durak Online Team**