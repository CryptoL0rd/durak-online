/**
 * WebSocket functionality test script
 * Tests Socket.io server connection, authentication, and basic functionality
 */

import { io } from 'socket.io-client';

class WebSocketTester {
  constructor() {
    this.socket = null;
    this.testResults = {
      connection: false,
      authentication: false,
      joinLobby: false,
      sendMessage: false,
      typingIndicators: false,
      disconnect: false
    };
  }

  async runAllTests() {
    console.log('🚀 Starting WebSocket functionality tests...\n');

    try {
      await this.testConnection();
      await this.testAuthentication();
      await this.testLobbyOperations();
      await this.testMessaging();
      await this.testTypingIndicators();
      await this.testDisconnect();

      this.printResults();
    } catch (error) {
      console.error('❌ Test suite failed:', error);
    }
  }

  async testConnection() {
    console.log('🔌 Testing Socket.io connection...');

    return new Promise((resolve, reject) => {
      try {
        this.socket = io('http://localhost:3001', {
          transports: ['websocket', 'polling'],
          timeout: 5000,
        });

        this.socket.on('connect', () => {
          console.log('✅ Connected successfully');
          this.testResults.connection = true;
          resolve();
        });

        this.socket.on('connect_error', (error) => {
          console.error('❌ Connection failed:', error.message);
          this.testResults.connection = false;
          reject(error);
        });

        // Timeout after 10 seconds
        setTimeout(() => {
          if (!this.testResults.connection) {
            console.error('❌ Connection timeout');
            reject(new Error('Connection timeout'));
          }
        }, 10000);

      } catch (error) {
        console.error('❌ Connection test error:', error);
        reject(error);
      }
    });
  }

  async testAuthentication() {
    console.log('🔐 Testing user authentication...');

    return new Promise((resolve, reject) => {
      if (!this.socket) {
        console.error('❌ No socket connection for authentication test');
        reject(new Error('No socket connection'));
        return;
      }

      // Listen for authentication response
      this.socket.on('authenticated', (data) => {
        console.log('✅ Authentication successful');
        this.testResults.authentication = true;
        resolve();
      });

      this.socket.on('error', (error) => {
        console.error('❌ Authentication failed:', error);
        this.testResults.authentication = false;
        reject(error);
      });

      // Send authentication request
      this.socket.emit('authenticate', {
        userId: 'test-user-' + Date.now(),
        displayName: 'Test User'
      });

      // Timeout after 5 seconds
      setTimeout(() => {
        if (!this.testResults.authentication) {
          console.error('❌ Authentication timeout');
          reject(new Error('Authentication timeout'));
        }
      }, 5000);
    });
  }

  async testLobbyOperations() {
    console.log('🏠 Testing lobby operations...');

    return new Promise((resolve, reject) => {
      if (!this.socket) {
        console.error('❌ No socket connection for lobby test');
        reject(new Error('No socket connection'));
        return;
      }

      // Listen for lobby join response
      this.socket.on('joined_lobby', (data) => {
        console.log('✅ Lobby join successful');
        this.testResults.joinLobby = true;

        // Leave lobby after successful join
        this.socket.emit('leave_lobby', { lobbyId: 'test-lobby' });
        resolve();
      });

      this.socket.on('error', (error) => {
        console.error('❌ Lobby operation failed:', error);
        this.testResults.joinLobby = false;
        reject(error);
      });

      // Try to join a test lobby
      this.socket.emit('join_lobby', {
        lobbyId: 'test-lobby'
      });

      // Timeout after 5 seconds
      setTimeout(() => {
        if (!this.testResults.joinLobby) {
          console.error('❌ Lobby operations timeout');
          reject(new Error('Lobby operations timeout'));
        }
      }, 5000);
    });
  }

  async testMessaging() {
    console.log('💬 Testing message sending...');

    return new Promise((resolve, reject) => {
      if (!this.socket) {
        console.error('❌ No socket connection for messaging test');
        reject(new Error('No socket connection'));
        return;
      }

      // Listen for new message
      this.socket.on('new_message', (data) => {
        console.log('✅ Message broadcasting successful');
        this.testResults.sendMessage = true;
        resolve();
      });

      this.socket.on('error', (error) => {
        console.error('❌ Message sending failed:', error);
        this.testResults.sendMessage = false;
        reject(error);
      });

      // Send a test message
      this.socket.emit('send_message', {
        lobby_id: 'test-lobby',
        content: 'Test message from WebSocket tester',
        message_type: 'TEXT',
        userId: 'test-user',
        displayName: 'Test User'
      });

      // Timeout after 5 seconds
      setTimeout(() => {
        if (!this.testResults.sendMessage) {
          console.error('❌ Message test timeout');
          reject(new Error('Message test timeout'));
        }
      }, 5000);
    });
  }

  async testTypingIndicators() {
    console.log('⌨️  Testing typing indicators...');

    return new Promise((resolve, reject) => {
      if (!this.socket) {
        console.error('❌ No socket connection for typing test');
        reject(new Error('No socket connection'));
        return;
      }

      let typingStartReceived = false;
      let typingStopReceived = false;

      // Listen for typing events
      this.socket.on('user_typing_start', (data) => {
        console.log('✅ Typing start received');
        typingStartReceived = true;
      });

      this.socket.on('user_typing_stop', (data) => {
        console.log('✅ Typing stop received');
        typingStopReceived = true;

        if (typingStartReceived && typingStopReceived) {
          this.testResults.typingIndicators = true;
          resolve();
        }
      });

      this.socket.on('error', (error) => {
        console.error('❌ Typing indicators failed:', error);
        this.testResults.typingIndicators = false;
        reject(error);
      });

      // Send typing start
      this.socket.emit('typing_start', { lobbyId: 'test-lobby' });

      // Wait a bit then send typing stop
      setTimeout(() => {
        this.socket.emit('typing_stop', { lobbyId: 'test-lobby' });
      }, 1000);

      // Timeout after 5 seconds
      setTimeout(() => {
        if (!this.testResults.typingIndicators) {
          console.error('❌ Typing indicators timeout');
          reject(new Error('Typing indicators timeout'));
        }
      }, 5000);
    });
  }

  async testDisconnect() {
    console.log('🔌 Testing disconnect...');

    return new Promise((resolve) => {
      if (!this.socket) {
        console.log('⚠️ No socket connection to disconnect');
        this.testResults.disconnect = true;
        resolve();
        return;
      }

      this.socket.on('disconnect', (reason) => {
        console.log('✅ Disconnected successfully:', reason);
        this.testResults.disconnect = true;
        resolve();
      });

      // Disconnect
      this.socket.disconnect();

      // Timeout after 3 seconds
      setTimeout(() => {
        if (!this.testResults.disconnect) {
          console.error('❌ Disconnect timeout');
          resolve(); // Don't fail the test for this
        }
      }, 3000);
    });
  }

  printResults() {
    console.log('\n📊 WebSocket Test Results:');
    console.log('==============================');

    const results = this.testResults;
    const totalTests = Object.keys(results).length;
    const passedTests = Object.values(results).filter(Boolean).length;

    Object.entries(results).forEach(([test, passed]) => {
      const icon = passed ? '✅' : '❌';
      const status = passed ? 'PASSED' : 'FAILED';
      console.log(`${icon} ${test}: ${status}`);
    });

    console.log('==============================');
    console.log(`Overall: ${passedTests}/${totalTests} tests passed`);

    if (passedTests === totalTests) {
      console.log('🎉 All WebSocket functionality tests passed!');
    } else {
      console.log('⚠️ Some tests failed. Check the issues above.');
    }
  }
}

// Run the tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new WebSocketTester();
  tester.runAllTests().catch(console.error);
}

export { WebSocketTester };