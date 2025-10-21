#!/usr/bin/env node

/**
 * Authentication Flow Test
 * Tests the complete mock authentication system
 */

const API_BASE_URL = 'http://localhost:3001/api';

class AuthTester {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.testUser = {
      id: 'test-user-' + Date.now(),
      username: 'TestUser' + Math.floor(Math.random() * 1000),
      email: 'test' + Date.now() + '@example.com',
    };
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:3000',
        ...options.headers,
      },
    };

    if (options.body) {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, config);
      return {
        success: response.ok,
        status: response.status,
        statusText: response.statusText,
        data: await response.json().catch(() => ({})),
        headers: {
          'access-control-allow-origin': response.headers.get('access-control-allow-origin'),
          'access-control-allow-credentials': response.headers.get('access-control-allow-credentials'),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: 0,
        headers: {},
      };
    }
  }

  async testProfileCreation() {
    console.log('\n👤 Testing Profile Creation');
    console.log('='.repeat(50));

    const result = await this.makeRequest('/profiles', {
      method: 'POST',
      headers: {
        'x-user-id': this.testUser.id,
        'x-display-name': this.testUser.username,
        'x-user-email': this.testUser.email,
      },
      body: {
        display_name: this.testUser.username,
        email: this.testUser.email,
      }
    });

    console.log(`POST /profiles: ${result.success ? '✅' : '❌'} ${result.status}`);
    if (result.success) {
      console.log(`   Profile created for: ${this.testUser.username}`);
    } else {
      console.log(`   Error: ${JSON.stringify(result.data)}`);
    }

    console.log(`   CORS Headers:`);
    console.log(`      Access-Control-Allow-Origin: ${result.headers['access-control-allow-origin'] || 'Missing'}`);
    console.log(`      Access-Control-Allow-Credentials: ${result.headers['access-control-allow-credentials'] || 'Missing'}`);

    return result.success;
  }

  async testProfileRetrieval() {
    console.log('\n🔍 Testing Profile Retrieval');
    console.log('='.repeat(50));

    const result = await this.makeRequest('/profiles/me', {
      headers: {
        'x-user-id': this.testUser.id,
        'x-display-name': this.testUser.username,
        'x-user-email': this.testUser.email,
      }
    });

    console.log(`GET /profiles/me: ${result.success ? '✅' : '❌'} ${result.status}`);
    if (result.success) {
      console.log(`   Retrieved profile:`, result.data);
    } else {
      console.log(`   Error: ${JSON.stringify(result.data)}`);
    }

    return result.success;
  }

  async testLobbyCreation() {
    console.log('\n🎮 Testing Lobby Creation with Auth');
    console.log('='.repeat(50));

    const result = await this.makeRequest('/lobbies', {
      method: 'POST',
      headers: {
        'x-user-id': this.testUser.id,
        'x-display-name': this.testUser.username,
        'x-user-email': this.testUser.email,
      },
      body: {
        name: `Test Lobby by ${this.testUser.username}`,
        capacity: 4,
        game_settings: {
          max_players: 4,
          is_private: false
        }
      }
    });

    console.log(`POST /lobbies: ${result.success ? '✅' : '❌'} ${result.status}`);
    if (result.success) {
      console.log(`   Lobby created:`, result.data);
      this.createdLobbyId = result.data?.id || result.data?._id;
    } else {
      console.log(`   Error: ${JSON.stringify(result.data)}`);
    }

    return result.success;
  }

  async testLobbyOperations() {
    console.log('\n🏨 Testing Lobby Operations');
    console.log('='.repeat(50));

    // Test listing lobbies
    const listResult = await this.makeRequest('/lobbies');
    console.log(`GET /lobbies: ${listResult.success ? '✅' : '❌'} ${listResult.status}`);
    if (listResult.success && Array.isArray(listResult.data)) {
      console.log(`   Found ${listResult.data.length} lobbies`);
    }

    // Test searching lobbies with proper criteria
    const searchResult = await this.makeRequest('/lobbies/search', {
      method: 'POST',
      body: {
        query: '',
        limit: 10
      }
    });
    console.log(`POST /lobbies/search: ${searchResult.success ? '✅' : '❌'} ${searchResult.status}`);
    if (searchResult.success && Array.isArray(searchResult.data)) {
      console.log(`   Search returned ${searchResult.data.length} results`);
    }

    return {
      list: listResult.success,
      search: searchResult.success,
    };
  }

  async testChatFunctionality() {
    console.log('\n💬 Testing Chat Functionality');
    console.log('='.repeat(50));

    if (!this.createdLobbyId) {
      console.log('   Skipping chat tests - no lobby created');
      return { skipped: true };
    }

    // Test getting messages
    const messagesResult = await this.makeRequest(`/lobbies/${this.createdLobbyId}/messages`);
    console.log(`GET /lobbies/:id/messages: ${messagesResult.success ? '✅' : '❌'} ${messagesResult.status}`);

    // Test sending a message
    const sendMessageResult = await this.makeRequest(`/lobbies/${this.createdLobbyId}/messages`, {
      method: 'POST',
      headers: {
        'x-user-id': this.testUser.id,
        'x-display-name': this.testUser.username,
      },
      body: {
        content: `Hello from ${this.testUser.username}!`,
        message_type: 'text'
      }
    });
    console.log(`POST /lobbies/:id/messages: ${sendMessageResult.success ? '✅' : '❌'} ${sendMessageResult.status}`);

    return {
      getMessages: messagesResult.success,
      sendMessage: sendMessageResult.success,
    };
  }

  async runAllTests() {
    console.log('🚀 Testing Complete Authentication Flow');
    console.log('=======================================');
    console.log(`Test User: ${this.testUser.username} (${this.testUser.id})`);
    console.log(`Time: ${new Date().toISOString()}`);

    const results = {
      profileCreation: await this.testProfileCreation(),
      profileRetrieval: await this.testProfileRetrieval(),
      lobbyCreation: await this.testLobbyCreation(),
      lobbyOps: await this.testLobbyOperations(),
      chat: await this.testChatFunctionality(),
    };

    this.printSummary(results);
    return results;
  }

  printSummary(results) {
    console.log('\n📊 Authentication Flow Test Results');
    console.log('===================================');

    const totalTests = Object.values(results).reduce((total, section) => {
      if (typeof section === 'boolean') {
        return total + 1;
      }
      if (section.skipped) {
        return total; // Don't count skipped tests
      }
      return total + Object.values(section).length;
    }, 0);

    const passedTests = Object.values(results).reduce((total, section) => {
      if (typeof section === 'boolean') {
        return total + (section ? 1 : 0);
      }
      if (section.skipped) {
        return total; // Don't count skipped tests
      }
      return total + Object.values(section).filter(Boolean).length;
    }, 0);

    console.log(`✅ Passed: ${passedTests}/${totalTests}`);

    console.log('\n🎯 Authentication Status:');
    if (results.profileCreation && results.profileRetrieval) {
      console.log('✅ Mock authentication system is working correctly');
      console.log('✅ User profiles can be created and retrieved');
    } else {
      console.log('❌ Authentication system needs attention');
    }

    if (results.lobbyCreation) {
      console.log('✅ Authenticated users can create lobbies');
    } else {
      console.log('❌ Lobby creation may need user setup first');
    }

    console.log('\n🔐 Mock Auth Headers Working:');
    console.log(`   x-user-id: ${this.testUser.id}`);
    console.log(`   x-display-name: ${this.testUser.username}`);
    console.log(`   x-user-email: ${this.testUser.email}`);
  }
}

// Run tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new AuthTester(API_BASE_URL);
  tester.runAllTests().catch(console.error);
}

export default AuthTester;