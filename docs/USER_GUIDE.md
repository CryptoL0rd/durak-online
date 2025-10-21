# 👤 Durak Online User Guide

## Welcome to Durak Online!
Durak Online is a modern web-based implementation of the classic Russian card game "Durak" (Дурак). This MVP version focuses on the core social features that make Durak great: creating lobbies, finding other players, and real-time communication.

## 🎮 Game Overview

### What is Durak?
Durak (Дурак) is Russia's most popular card game, typically played by 2-6 players with a 36-card deck. The objective is to be the first player to discard all your cards, while the last player remaining with cards becomes the "durak" (fool).

### MVP Features
- **🏠 Home**: Welcome screen with navigation to all features
- **🔍 Lobby Discovery**: Browse and search for active game lobbies
- **➕ Create Lobby**: Set up your own game with custom settings
- **💬 Real-time Chat**: Communicate with other players in your lobby
- **⚙️ Profile Settings**: Customize your avatar and preferences

## 🚀 Getting Started

### Accessing the Application
1. **Open your web browser** (Chrome, Firefox, Safari, or Edge recommended)
2. **Navigate to**: `http://localhost:3000` (development) or your production URL
3. **Accept any browser permissions** for a smooth experience

### First Time Setup
1. **Create your profile** using the profile settings page
2. **Choose your avatar** from available options
3. **Customize your preferences** (theme, sound, notifications)

## 🎯 Core Features Guide

### 1. Home Page
**Location**: `http://localhost:3000`

The home page serves as your central hub:
- **Navigation Menu**: Quick access to all features
- **Quick Stats**: View active lobbies and online players
- **Recent Activity**: See your recent games and lobbies

**Navigation Tips**:
- Use the sidebar menu for quick navigation
- Check the top bar for real-time status updates
- Mobile users: Tap the hamburger menu (≡) to access navigation

### 2. Lobby Discovery
**Location**: `http://localhost:3000/lobby-discovery`

Find and join existing game lobbies:
- **Browse Lobbies**: See all active lobbies in real-time
- **Filter Options**: Filter by capacity, game status, or player count
- **Search Function**: Find specific lobbies by name
- **Real-time Updates**: See when new lobbies are created or players join/leave

**How to Join a Lobby**:
1. Browse or search for a lobby
2. Click the "Join" button
3. Wait for confirmation (if lobby requires approval)
4. Start chatting with other players!

**Lobby Status Indicators**:
- 🟢 **WAITING**: Lobby is open for new players
- 🟡 **IN_GAME**: Game is currently in progress
- 🔴 **FINISHED**: Game has completed
- ⚫ **CLOSED**: Lobby is no longer accepting players

### 3. Creating a Lobby
**Location**: `http://localhost:3000/create-lobby`

Set up your own game lobby:
- **Lobby Name**: Choose a unique, descriptive name
- **Capacity**: Set maximum number of players (2-6)
- **Game Settings**: Configure deck size and game rules
- **Privacy**: Option for private lobbies (password-protected)

**Creating a Lobby**:
1. Click "Create Lobby" from the navigation or home page
2. Fill in the required information:
   - Lobby name (required)
   - Maximum players (2-6, default: 4)
   - Game settings (optional)
3. Click "Create" to launch your lobby
4. Share the lobby link with friends!

**Advanced Settings**:
- **Deck Size**: 36 cards (standard) or 52 cards (with jokers)
- **Attack Limit**: Maximum cards that can be played in one attack
- **Allow Surrender**: Whether players can concede the game

### 4. Real-time Chat
**Available in**: Any joined lobby

Communicate with other players instantly:
- **Send Messages**: Type and send messages to all lobby members
- **Message History**: View previous messages since you joined
- **Real-time Updates**: See messages appear instantly
- **Emoji Support**: Express yourself with emojis

**Chat Features**:
- Messages are saved and persist during your session
- See when other players are typing
- Message timestamps help track conversation flow
- Clean, modern chat interface

**Chat Etiquette**:
- Be respectful to other players
- Use appropriate language
- Help new players learn the game
- Report any issues to moderators

### 5. Profile Settings
**Location**: `http://localhost:3000/profile-settings`

Customize your gaming experience:
- **Avatar Selection**: Choose from multiple avatar options
- **Display Name**: Set your visible username
- **Preferences**: Configure game and UI settings
- **Privacy**: Control who can see your profile

**Available Settings**:
- **Theme**: Light, dark, or auto (follows system preference)
- **Sound Effects**: Enable/disable game sounds
- **Music**: Background music during games
- **Notifications**: Browser notifications for game events
- **Language**: Interface language (English default)
- **Auto-ready**: Automatically mark yourself as ready when joining lobbies

## 🎮 How to Play Durak (Quick Guide)

### Objective
Be the first player to get rid of all your cards. The last player with cards remaining is the "durak" (fool).

### Basic Rules (MVP Version)
1. **Deck**: 36 cards (6 through Ace, no jokers)
2. **Players**: 2-6 players per game
3. **Trump Card**: The bottom card of the deck determines the trump suit
4. **Attacking**: Play cards to force other players to defend
5. **Defending**: Beat attacking cards with higher cards of the same suit or trump cards

### Game Flow
1. **Setup**: Players receive 6 cards each
2. **Trump**: Reveal the trump suit
3. **Attack Phase**: Attacker plays cards, defender must beat them
4. **Continue**: Game continues until one player runs out of cards

## 📱 Mobile Experience

### Responsive Design
Durak Online is fully responsive and works great on:
- **Smartphones**: iPhone, Android devices
- **Tablets**: iPad, Android tablets
- **Desktop**: Windows, Mac, Linux computers

### Mobile-Specific Features
- **Touch-friendly**: Large buttons and easy tap targets
- **Swipe Gestures**: Navigate between lobbies with swipes
- **Mobile Keyboard**: Optimized for typing messages
- **Portrait/Landscape**: Works in both orientations

### Mobile Tips
- Enable notifications to stay updated on game invites
- Use fullscreen mode for immersive gameplay
- Charge your device before long gaming sessions
- Use WiFi for stable real-time connections

## 🔧 Troubleshooting

### Common Issues

#### Can't Connect to Server
- **Check your internet connection**
- **Verify the server is running** (should see "Connected" status)
- **Refresh the page** and try again
- **Clear browser cache** if problems persist

#### Lobby Not Appearing
- **Refresh the lobby list**
- **Check if lobby is full** (capacity reached)
- **Verify lobby status** (not closed or finished)
- **Try creating a new lobby** if issues continue

#### Chat Messages Not Sending
- **Check your internet connection**
- **Verify you're in a valid lobby**
- **Try refreshing the page**
- **Check browser console** for error messages

#### Profile Settings Not Saving
- **Ensure you're logged in**
- **Check for validation errors** (red text indicators)
- **Try refreshing and saving again**
- **Clear browser data** if problems persist

### Getting Help
- **Check the browser console** (F12) for technical errors
- **Verify your browser compatibility** (Chrome 90+, Firefox 88+, Safari 14+)
- **Test on a different device** if possible
- **Report bugs** through the feedback form

## 🛡️ Safety & Community

### Community Guidelines
- **Respect other players**: Be kind and considerate
- **No harassment**: Any form of harassment will result in bans
- **Fair play**: No cheating or exploiting bugs
- **Appropriate content**: Keep conversations family-friendly

### Privacy & Security
- **Your data is secure**: We use industry-standard encryption
- **Privacy controls**: Choose what information to share
- **Report abuse**: Use the report feature for inappropriate behavior
- **Safe gaming**: Play responsibly and take breaks

### Account Safety
- **Keep your profile secure**: Don't share account details
- **Use appropriate display names**: No offensive or misleading names
- **Report suspicious activity**: Help keep the community safe
- **Regular updates**: Keep the app updated for latest security features

## 📈 What's Next?

### Upcoming Features (Post-MVP)
- **Full Durak Game Logic**: Complete card game implementation
- **Game Rooms**: Private and public game rooms
- **Tournaments**: Competitive gameplay modes
- **Friends System**: Add and invite friends
- **Statistics**: Track your gaming performance
- **Achievements**: Unlock badges and rewards
- **Mobile App**: Native iOS and Android applications

### Beta Testing
- **Report bugs**: Help us improve the game
- **Suggest features**: Share your ideas for new functionality
- **Join our community**: Connect with other Durak enthusiasts
- **Stay updated**: Follow development progress

## 🎉 Enjoy Playing!

Thank you for choosing Durak Online! We're excited to have you as part of our growing community of card game enthusiasts.

**Happy gaming!** 🎮🃏

---

**Version**: MVP 1.0.0
**Last Updated**: 2025-10-20
**Support**: Available through in-app feedback
**Community**: Join our Discord for tips and discussions