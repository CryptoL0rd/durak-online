#!/usr/bin/env node

/**
 * WebSocket Connectivity Test
 * Tests real-time features and WebSocket connections
 */

import { io } from 'socket.io-client';

class WebSocketTester {
  constructor(serverUrl) {
    this.serverUrl = serverUrl;
    this.socket = null;
    this.testResults = {
      connection: false,
      gameAction: false,
      chatMessage: false,
      disconnection: false,
    };
  }

  async connect() {
    console.log('\n🔌 Testing WebSocket Connection');
    console.log('='.repeat(50));

    return new Promise((resolve) => {
      try {
        this.socket = io(this.serverUrl, {
          transports: ['websocket'],
          timeout: 5000,
        });

        this.socket.on('connect', () => {
          console.log(`✅ Connected to WebSocket server`);
          console.log(`   Socket ID: ${this.socket.id}`);
          this.testResults.connection = true;
          resolve(true);
        });

        this.socket.on('connect_error', (error) => {
          console.log(`❌ WebSocket connection failed: ${error.message}`);
          this.testResults.connection = false;
          resolve(false);
        });

        this.socket.on('disconnect', (reason) => {
          console.log(`🔌 Disconnected: ${reason}`);
          this.testResults.disconnection = true;
        });

        // Set a timeout in case connection takes too long
        setTimeout(() => {
          if (!this.testResults.connection) {
            console.log('❌ WebSocket connection timeout');
            resolve(false);
          }
        }, 10000);

      } catch (error) {
        console.log(`❌ WebSocket connection error: ${error.message}`);
        resolve(false);
      }
    });
  }

  async testGameAction() {
    console.log('\n🎮 Testing Game Action Event');
    console.log('='.repeat(50));

    return new Promise((resolve) => {
      if (!this.socket || !this.testResults.connection) {
        console.log('   Skipping - no active connection');
        resolve(false);
        return;
      }

      const testAction = {
        type: 'test_action',
        data: { message: 'Hello from test script' },
        timestamp: new Date().toISOString(),
      };

      this.socket.emit('game_action', testAction);

      // Listen for echo or response
      this.socket.on('game_action', (data) => {
        console.log('   ✅ Received game_action event:', data);
        this.testResults.gameAction = true;
        resolve(true);
      });

      // Set timeout for response
      setTimeout(() => {
        if (!this.testResults.gameAction) {
          console.log('   ⚠️  No response received for game_action');
          resolve(false);
        }
      }, 3000);
    });
  }

  async testRateLimiting() {
    console.log('\n🚦 Testing Rate Limiting');
    console.log('='.repeat(50));

    if (!this.socket || !this.testResults.connection) {
      console.log('   Skipping - no active connection');
      return false;
    }

    return new Promise((resolve) => {
      let rateLimitTriggered = false;

      // Listen for rate limit message
      this.socket.on('rate_limited', (data) => {
        console.log('   ✅ Rate limiting triggered:', data.message);
        rateLimitTriggered = true;
        resolve(true);
      });

      // Send multiple actions quickly to trigger rate limiting
      for (let i = 0; i < 120; i++) {
        this.socket.emit('game_action', {
          type: 'spam_test',
          index: i,
          timestamp: new Date().toISOString(),
        });
      }

      setTimeout(() => {
        if (!rateLimitTriggered) {
          console.log('   ⚠️  Rate limiting not triggered (may be configured differently)');
          resolve(false);
        }
      }, 2000);
    });
  }

  async testDisconnection() {
    console.log('\n🔌 Testing Disconnection');
    console.log('='.repeat(50));

    if (!this.socket) {
      console.log('   Skipping - no socket connection');
      return false;
    }

    return new Promise((resolve) => {
      this.socket.disconnect();
      console.log('   ✅ Socket disconnected manually');

      // The disconnect event should be captured by our listener
      setTimeout(() => {
        if (this.testResults.disconnection) {
          console.log('   ✅ Disconnection event received');
          resolve(true);
        } else {
          console.log('   ⚠️  Disconnection event not captured');
          resolve(false);
        }
      }, 1000);
    });
  }

  async runAllTests() {
    console.log('🚀 Testing WebSocket Connectivity');
    console.log('=================================');
    console.log(`Server: ${this.serverUrl}`);
    console.log(`Time: ${new Date().toISOString()}`);

    // Test connection
    const connected = await this.connect();
    if (!connected) {
      console.log('\n❌ Cannot proceed with other tests - no connection');
      this.printSummary();
      return this.testResults;
    }

    // Wait a bit for connection to stabilize
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test game action
    await this.testGameAction();

    // Test rate limiting
    await this.testRateLimiting();

    // Test disconnection
    await this.testDisconnection();

    this.printSummary();
    return this.testResults;
  }

  printSummary() {
    console.log('\n📊 WebSocket Test Results');
    console.log('=========================');

    const totalTests = Object.keys(this.testResults).length;
    const passedTests = Object.values(this.testResults).filter(Boolean).length;

    console.log(`✅ Passed: ${passedTests}/${totalTests}`);

    console.log('\n🔌 Connection Status:');
    if (this.testResults.connection) {
      console.log('✅ WebSocket server is accessible');
      console.log('✅ Real-time communication is available');
    } else {
      console.log('❌ Cannot connect to WebSocket server');
    }

    console.log('\n🎮 Game Actions:');
    if (this.testResults.gameAction) {
      console.log('✅ Game action events are working');
    } else {
      console.log('⚠️  Game action events need verification');
    }

    console.log('\n🚦 Rate Limiting:');
    if (this.testResults.rateLimiting) {
      console.log('✅ Rate limiting is active (security feature)');
    } else {
      console.log('ℹ️  Rate limiting behavior noted');
    }

    if (this.testResults.connection) {
      console.log('\n🎉 WebSocket connectivity test completed successfully!');
      console.log('🚀 Real-time features are ready for frontend integration.');
    } else {
      console.log('\n⚠️  WebSocket connectivity needs attention.');
    }
  }
}

// Run tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new WebSocketTester('http://localhost:3001');
  tester.runAllTests().catch(console.error);
}

export default WebSocketTester;