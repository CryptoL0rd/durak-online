/**
 * Simple WebSocket connection test
 */

import { io } from 'socket.io-client';

console.log('🔌 Testing Socket.io connection to localhost:3001...');

const socket = io('http://localhost:3001', {
  transports: ['websocket', 'polling'],
  timeout: 5000,
});

socket.on('connect', () => {
  console.log('✅ Successfully connected to Socket.io server');
  console.log('🔐 Testing authentication...');

  // Test authentication
  socket.emit('authenticate', {
    userId: 'test-user-' + Date.now(),
    displayName: 'Test User'
  });

  socket.on('authenticated', (data) => {
    console.log('✅ Authentication successful');
    console.log('🏠 Testing lobby join...');

    // Test lobby join
    socket.emit('join_lobby', { lobbyId: 'test-lobby' });

    socket.on('joined_lobby', (data) => {
      console.log('✅ Successfully joined lobby');
      console.log('💬 Testing message send...');

      // Test message sending
      socket.emit('send_message', {
        lobby_id: 'test-lobby',
        content: 'Test message',
        message_type: 'TEXT',
        userId: 'test-user-' + Date.now(),
        displayName: 'Test User'
      });

      socket.on('new_message', (data) => {
        console.log('✅ Message broadcasting works');
        console.log('✅ All basic WebSocket functionality verified!');
        socket.disconnect();
        process.exit(0);
      });

      socket.on('error', (error) => {
        console.error('❌ Message test failed:', error);
        socket.disconnect();
        process.exit(1);
      });

      // Timeout for message test
      setTimeout(() => {
        console.error('❌ Message test timeout');
        socket.disconnect();
        process.exit(1);
      }, 5000);

    });

    socket.on('error', (error) => {
      console.error('❌ Lobby join failed:', error);
      socket.disconnect();
      process.exit(1);
    });

    // Timeout for lobby join test
    setTimeout(() => {
      console.error('❌ Lobby join timeout');
      socket.disconnect();
      process.exit(1);
    }, 5000);

  });

  socket.on('error', (error) => {
    console.error('❌ Authentication failed:', error);
    socket.disconnect();
    process.exit(1);
  });

  // Timeout for authentication test
  setTimeout(() => {
    console.error('❌ Authentication timeout');
    socket.disconnect();
    process.exit(1);
  }, 5000);

});

socket.on('connect_error', (error) => {
  console.error('❌ Failed to connect to Socket.io server:', error.message);
  process.exit(1);
});

// Overall timeout
setTimeout(() => {
  console.error('❌ Overall test timeout');
  socket.disconnect();
  process.exit(1);
}, 15000);