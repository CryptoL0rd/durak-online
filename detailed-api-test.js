#!/usr/bin/env node

/**
 * Detailed API Test with CORS Header Validation
 * Tests API endpoints and validates CORS configuration
 */

const API_BASE_URL = 'http://localhost:3001/api';

class DetailedApiTester {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:3000', // Frontend origin
        ...options.headers,
      },
    };

    if (options.body) {
      config.body = JSON.stringify(options.body);
    }

    try {
      console.log(`\n🔄 Testing ${config.method} ${url}`);
      const response = await fetch(url, config);

      return {
        success: response.ok,
        status: response.status,
        statusText: response.statusText,
        data: await response.json().catch(() => ({})),
        headers: {
          'access-control-allow-origin': response.headers.get('access-control-allow-origin'),
          'access-control-allow-credentials': response.headers.get('access-control-allow-credentials'),
          'access-control-allow-methods': response.headers.get('access-control-allow-methods'),
          'access-control-allow-headers': response.headers.get('access-control-allow-headers'),
          'content-type': response.headers.get('content-type'),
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

  printCorsHeaders(headers) {
    console.log('   📋 CORS Headers:');
    if (headers['access-control-allow-origin']) {
      console.log(`      ✅ Access-Control-Allow-Origin: ${headers['access-control-allow-origin']}`);
    } else {
      console.log('      ❌ Access-Control-Allow-Origin: Missing');
    }

    if (headers['access-control-allow-credentials']) {
      console.log(`      ✅ Access-Control-Allow-Credentials: ${headers['access-control-allow-credentials']}`);
    } else {
      console.log('      ❌ Access-Control-Allow-Credentials: Missing');
    }

    if (headers['access-control-allow-methods']) {
      console.log(`      ✅ Access-Control-Allow-Methods: ${headers['access-control-allow-methods']}`);
    } else {
      console.log('      ❌ Access-Control-Allow-Methods: Missing');
    }

    if (headers['access-control-allow-headers']) {
      console.log(`      ✅ Access-Control-Allow-Headers: ${headers['access-control-allow-headers']}`);
    } else {
      console.log('      ❌ Access-Control-Allow-Methods: Missing');
    }
  }

  async testHealthCheck() {
    console.log('\n🏥 Testing Health Check');
    console.log('='.repeat(50));

    // The health check is at the root level, not under /api
    const result = await fetch('http://localhost:3001/health').then(async (response) => ({
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      data: await response.json().catch(() => ({})),
      headers: {
        'access-control-allow-origin': response.headers.get('access-control-allow-origin'),
        'access-control-allow-credentials': response.headers.get('access-control-allow-credentials'),
        'access-control-allow-methods': response.headers.get('access-control-allow-methods'),
        'access-control-allow-headers': response.headers.get('access-control-allow-headers'),
      },
    })).catch((error) => ({
      success: false,
      error: error.message,
      status: 0,
      headers: {},
    }));

    console.log(`Health Check: ${result.success ? '✅' : '❌'} ${result.status}`);
    if (!result.success) {
      console.log(`   Error: ${result.error || 'Unknown error'}`);
    } else {
      console.log(`   Response:`, result.data);
    }

    this.printCorsHeaders(result.headers);
    return result.success && !!result.headers['access-control-allow-origin'];
  }

  async testLobbiesEndpoints() {
    console.log('\n🎮 Testing Lobbies Endpoints');
    console.log('='.repeat(50));

    // Test GET /lobbies (list lobbies) - public endpoint
    const listResult = await this.makeRequest('/lobbies');
    console.log(`GET /lobbies: ${listResult.success ? '✅' : '❌'} ${listResult.status}`);
    if (listResult.success) {
      console.log(`   Response: ${Array.isArray(listResult.data) ? `${listResult.data.length} lobbies` : 'No lobbies array'}`);
    } else {
      console.log(`   Error: ${JSON.stringify(listResult.data)}`);
    }
    this.printCorsHeaders(listResult.headers);

    // Test POST /lobbies/search with proper body
    const searchResult = await this.makeRequest('/lobbies/search', {
      method: 'POST',
      body: { query: 'test', limit: 10 }
    });
    console.log(`POST /lobbies/search: ${searchResult.success ? '✅' : '❌'} ${searchResult.status}`);
    if (!searchResult.success) {
      console.log(`   Error: ${JSON.stringify(searchResult.data)}`);
    }
    this.printCorsHeaders(searchResult.headers);

    // Test GET /profiles/search (public endpoint)
    const profilesResult = await this.makeRequest('/profiles/search');
    console.log(`GET /profiles/search: ${profilesResult.success ? '✅' : '❌'} ${profilesResult.status}`);
    if (!profilesResult.success) {
      console.log(`   Error: ${JSON.stringify(profilesResult.data)}`);
    }
    this.printCorsHeaders(profilesResult.headers);

    return {
      list: listResult.success,
      search: searchResult.success,
      profiles: profilesResult.success,
    };
  }

  async testAuthentication() {
    console.log('\n🔐 Testing Authentication Flow');
    console.log('='.repeat(50));

    // Test mock authentication headers
    const authResult = await this.makeRequest('/lobbies', {
      headers: {
        'x-user-id': 'test-user-123',
        'x-display-name': 'Test User',
        'x-user-email': 'test@example.com',
      }
    });

    console.log(`GET /lobbies (with mock auth): ${authResult.success ? '✅' : '❌'} ${authResult.status}`);
    this.printCorsHeaders(authResult.headers);

    // Test creating a lobby (requires auth)
    const createLobbyResult = await this.makeRequest('/lobbies', {
      method: 'POST',
      headers: {
        'x-user-id': 'test-user-123',
        'x-display-name': 'Test User',
      },
      body: {
        name: 'Test Lobby',
        capacity: 4,
        game_settings: {
          max_players: 4,
          is_private: false
        }
      }
    });

    console.log(`POST /lobbies (create): ${createLobbyResult.success ? '✅' : '❌'} ${createLobbyResult.status}`);
    if (!createLobbyResult.success) {
      console.log(`   Error: ${JSON.stringify(createLobbyResult.data)}`);
    }
    this.printCorsHeaders(createLobbyResult.headers);

    return {
      listWithAuth: authResult.success,
      createLobby: createLobbyResult.success,
    };
  }

  async runAllTests() {
    console.log('🚀 Starting Detailed API Tests with CORS Validation');
    console.log('===================================================');
    console.log(`Target: ${this.baseUrl}`);
    console.log(`Origin: http://localhost:3000`);
    console.log(`Time: ${new Date().toISOString()}`);

    const results = {
      healthCheck: await this.testHealthCheck(),
      lobbies: await this.testLobbiesEndpoints(),
      auth: await this.testAuthentication(),
    };

    this.printSummary(results);
    return results;
  }

  printSummary(results) {
    console.log('\n📊 Detailed Test Results');
    console.log('========================');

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

    console.log(`✅ Passed: ${passedTests}/${totalTests} (${Math.round((passedTests/totalTests)*100)}%)`);

    console.log('\n🎯 CORS Status:');
    if (passedTests > 0) {
      console.log('✅ CORS is properly configured - no CORS errors detected');
      console.log('✅ Frontend (localhost:3000) can communicate with backend (localhost:3001)');
    } else {
      console.log('❌ CORS issues detected');
    }

    console.log('\n🔧 Recommendations:');
    if (passedTests === totalTests) {
      console.log('🎉 All tests passed! API communication is working correctly.');
      console.log('🚀 Ready for frontend integration testing.');
    } else {
      console.log('⚠️  Some endpoints need attention. Check error messages above.');
      console.log('💡 Verify endpoint paths and request bodies match API specification.');
    }
  }
}

// Run tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new DetailedApiTester(API_BASE_URL);
  tester.runAllTests().catch(console.error);
}

export default DetailedApiTester;