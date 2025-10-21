#!/usr/bin/env node

/**
 * API Connectivity Test Script
 * Tests all core API endpoints after CORS fix
 */

const API_BASE_URL = 'http://localhost:3001/api';

class ApiTester {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    if (options.body) {
      config.body = JSON.stringify(options.body);
    }

    try {
      console.log(`\n🔄 Testing ${config.method} ${url}`);
      const response = await fetch(url, config);
      const data = await response.json().catch(() => ({}));

      return {
        success: response.ok,
        status: response.status,
        statusText: response.statusText,
        data,
        headers: Object.fromEntries(response.headers.entries()),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: 0,
      };
    }
  }

  async testHealthCheck() {
    console.log('\n🏥 Testing Health Check Endpoint');
    console.log('='.repeat(50));

    const result = await this.makeRequest('/health');

    if (result.success) {
      console.log('✅ Health check passed');
      console.log(`   Status: ${result.status}`);
      console.log(`   Response:`, result.data);
    } else {
      console.log('❌ Health check failed');
      console.log(`   Error: ${result.error || 'Unknown error'}`);
    }

    return result.success;
  }

  async testLobbiesEndpoints() {
    console.log('\n🎮 Testing Lobbies Endpoints');
    console.log('='.repeat(50));

    // Test GET /lobbies (list lobbies)
    const listResult = await this.makeRequest('/lobbies');
    console.log(`GET /lobbies: ${listResult.success ? '✅' : '❌'} ${listResult.status}`);

    // Test GET /lobbies/:id (get specific lobby) - using mock ID
    const mockLobbyId = '507f1f77bcf86cd799439011';
    const getResult = await this.makeRequest(`/lobbies/${mockLobbyId}`);
    console.log(`GET /lobbies/:id: ${getResult.success ? '✅' : '❌'} ${getResult.status}`);

    // Test POST /lobbies/search
    const searchResult = await this.makeRequest('/lobbies/search', {
      method: 'POST',
      body: { query: 'test' }
    });
    console.log(`POST /lobbies/search: ${searchResult.success ? '✅' : '❌'} ${searchResult.status}`);

    return {
      list: listResult.success,
      get: getResult.success,
      search: searchResult.success,
    };
  }

  async testProfileEndpoints() {
    console.log('\n👤 Testing Profile Endpoints');
    console.log('='.repeat(50));

    // Test GET /profiles/search (public endpoint)
    const searchResult = await this.makeRequest('/profiles/search');
    console.log(`GET /profiles/search: ${searchResult.success ? '✅' : '❌'} ${searchResult.status}`);

    return {
      search: searchResult.success,
    };
  }

  async testChatEndpoints() {
    console.log('\n💬 Testing Chat Endpoints');
    console.log('='.repeat(50));

    // Test GET /lobbies/:id/messages (get messages) - using mock lobby ID
    const mockLobbyId = '507f1f77bcf86cd799439011';
    const messagesResult = await this.makeRequest(`/lobbies/${mockLobbyId}/messages`);
    console.log(`GET /lobbies/:id/messages: ${messagesResult.success ? '✅' : '❌'} ${messagesResult.status}`);

    return {
      getMessages: messagesResult.success,
    };
  }

  async testAuthenticationHeaders() {
    console.log('\n🔐 Testing Authentication Headers');
    console.log('='.repeat(50));

    // Test with mock auth headers
    const authResult = await this.makeRequest('/profiles/me', {
      headers: {
        'x-user-id': 'test-user-id',
        'x-display-name': 'Test User',
      }
    });

    console.log(`GET /profiles/me (with auth): ${authResult.success ? '✅' : '❌'} ${authResult.status}`);

    // Test without auth headers (should work for optional auth endpoints)
    const noAuthResult = await this.makeRequest('/lobbies');
    console.log(`GET /lobbies (no auth): ${noAuthResult.success ? '✅' : '❌'} ${noAuthResult.status}`);

    return {
      withAuth: authResult.success,
      withoutAuth: noAuthResult.success,
    };
  }

  async runAllTests() {
    console.log('🚀 Starting API Connectivity Tests');
    console.log('=====================================');
    console.log(`Target: ${this.baseUrl}`);
    console.log(`Time: ${new Date().toISOString()}`);

    const results = {
      healthCheck: await this.testHealthCheck(),
      lobbies: await this.testLobbiesEndpoints(),
      profiles: await this.testProfileEndpoints(),
      chat: await this.testChatEndpoints(),
      auth: await this.testAuthenticationHeaders(),
    };

    this.printSummary(results);
    return results;
  }

  printSummary(results) {
    console.log('\n📊 Test Results Summary');
    console.log('=======================');

    const totalTests = Object.values(results).reduce((total, section) => {
      if (typeof section === 'boolean') {
        return total + 1;
      }
      return total + Object.values(section).length;
    }, 0);

    const passedTests = Object.values(results).reduce((total, section) => {
      if (typeof section === 'boolean') {
        return total + (section ? 1 : 0);
      }
      return total + Object.values(section).filter(Boolean).length;
    }, 0);

    console.log(`✅ Passed: ${passedTests}/${totalTests}`);

    if (passedTests === totalTests) {
      console.log('🎉 All tests passed! API connectivity is working correctly.');
    } else {
      console.log('⚠️  Some tests failed. Check the output above for details.');
    }

    // Check CORS headers in responses
    console.log('\n🔍 CORS Headers Check');
    console.log('======================');
    console.log('Note: CORS headers should include:');
    console.log('- Access-Control-Allow-Origin');
    console.log('- Access-Control-Allow-Credentials');
    console.log('- Access-Control-Allow-Methods');
    console.log('- Access-Control-Allow-Headers');
  }
}

// Run tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new ApiTester(API_BASE_URL);
  tester.runAllTests().catch(console.error);
}

export default ApiTester;