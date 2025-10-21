/**
 * Backend API types and interfaces for Durak Online
 * Shared types between frontend and backend
 */
// =============================================================================
// LOBBY TYPES (copied from frontend for backend use)
// =============================================================================
// Lobby status enumeration
export var LobbyStatus;
(function (LobbyStatus) {
    LobbyStatus["WAITING"] = "WAITING";
    LobbyStatus["IN_GAME"] = "IN_GAME";
    LobbyStatus["FINISHED"] = "FINISHED";
    LobbyStatus["CLOSED"] = "CLOSED";
})(LobbyStatus || (LobbyStatus = {}));
export const MessageType = {
    TEXT: 'TEXT',
    EMOJI: 'EMOJI',
    SYSTEM: 'SYSTEM',
    GAME_ACTION: 'GAME_ACTION',
    IMAGE: 'IMAGE',
    FILE: 'FILE',
};
export const MessageStatus = {
    SENDING: 'SENDING',
    SENT: 'SENT',
    DELIVERED: 'DELIVERED',
    READ: 'READ',
    FAILED: 'FAILED',
};
