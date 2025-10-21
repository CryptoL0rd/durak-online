/**
 * API routes configuration
 */
import { Router } from 'express';
import { LobbyController } from '../controllers/lobby-controller.js';
import { ChatController } from '../controllers/chat-controller.js';
import { ProfileController } from '../controllers/profile-controller.js';
import { validateBody, sanitizeInput } from '../middleware/validation.js';
import { ValidationRules } from '../middleware/validation.js';
import { mockAuthMiddleware, optionalAuthMiddleware } from '../middleware/auth.js';
const router = Router();
// Apply sanitization to all routes
router.use(sanitizeInput);
// Lobby routes
router.post('/lobbies', mockAuthMiddleware, validateBody({
    name: {
        required: true,
        minLength: ValidationRules.lobbyName.minLength,
        maxLength: ValidationRules.lobbyName.maxLength,
        pattern: ValidationRules.lobbyName.pattern,
    },
    capacity: {
        required: true,
        min: ValidationRules.capacity.min,
        max: ValidationRules.capacity.max,
    },
    password: {
        required: false,
        minLength: ValidationRules.password.minLength,
        maxLength: ValidationRules.password.maxLength,
    },
    game_settings: {
        required: false,
    },
}), LobbyController.createLobby);
router.get('/lobbies', optionalAuthMiddleware, LobbyController.listLobbies);
router.post('/lobbies/search', optionalAuthMiddleware, LobbyController.searchLobbies);
router.get('/lobbies/:id', optionalAuthMiddleware, LobbyController.getLobby);
router.post('/lobbies/:id/join', mockAuthMiddleware, validateBody({
    password: {
        required: false,
        minLength: ValidationRules.password.minLength,
        maxLength: ValidationRules.password.maxLength,
    },
}), LobbyController.joinLobby);
// Chat routes
router.get('/lobbies/:id/messages', optionalAuthMiddleware, ChatController.getMessages);
router.post('/lobbies/:id/messages', mockAuthMiddleware, validateBody({
    content: {
        required: true,
        maxLength: ValidationRules.message.maxLength,
    },
    message_type: {
        required: false,
    },
    reply_to_id: {
        required: false,
    },
}), ChatController.sendMessage);
router.post('/lobbies/:id/messages/:messageId/reactions', mockAuthMiddleware, validateBody({
    emoji: {
        required: true,
    },
}), ChatController.addReaction);
router.delete('/lobbies/:id/messages/:messageId/reactions/:emoji', mockAuthMiddleware, ChatController.removeReaction);
router.put('/lobbies/:id/messages/:messageId', mockAuthMiddleware, validateBody({
    content: {
        required: true,
        maxLength: ValidationRules.message.maxLength,
    },
}), ChatController.editMessage);
// Profile routes
router.post('/profiles', mockAuthMiddleware, validateBody({
    display_name: {
        required: true,
        minLength: ValidationRules.displayName.minLength,
        maxLength: ValidationRules.displayName.maxLength,
        pattern: ValidationRules.displayName.pattern,
    },
    avatar_id: {
        required: false,
    },
    email: {
        required: false,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
}), ProfileController.createProfile);
router.get('/profiles/me', mockAuthMiddleware, ProfileController.getMyProfile);
router.put('/profiles', mockAuthMiddleware, validateBody({
    display_name: {
        required: false,
        minLength: ValidationRules.displayName.minLength,
        maxLength: ValidationRules.displayName.maxLength,
        pattern: ValidationRules.displayName.pattern,
    },
    avatar_id: {
        required: false,
    },
    email: {
        required: false,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
}), ProfileController.updateProfile);
router.get('/profiles/search', optionalAuthMiddleware, ProfileController.searchUsers);
export default router;
