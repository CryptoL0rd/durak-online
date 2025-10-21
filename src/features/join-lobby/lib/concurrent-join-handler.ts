import { LobbyId } from '../../../entities/lobby/lib/types'; // Assuming LobbyId type is defined elsewhere
import { joinLobby as apiJoinLobby } from '@/shared/api/lobbyService'; // Mock API call

// This class helps manage concurrent attempts to join a lobby, preventing race conditions.

interface JoinAttempt {
  lobbyId: LobbyId;
  resolve: (success: boolean) => void;
  reject: (error: Error) => void;
}

export class ConcurrentJoinHandler {
  private activeJoinAttempts = new Map<LobbyId, Promise<boolean>>();
  private joinQueue: JoinAttempt[] = [];
  private isProcessingQueue = false;

  /**
   * Attempts to join a lobby. If a join is already in progress for the same lobby,
   * it queues the new attempt and returns a promise that resolves when the existing
   * attempt completes.
   * @param lobbyId - The ID of the lobby to join.
   * @returns A promise that resolves to true if the join was successful, false otherwise.
   */
  public async attemptJoin(lobbyId: LobbyId): Promise<boolean> {
    return new Promise<boolean>((resolve, reject) => {
      // Check if a join attempt is already in progress for this lobby
      if (this.activeJoinAttempts.has(lobbyId)) {
        // If so, queue this attempt to be processed after the current one finishes.
        // We will resolve/reject this promise when the existing attempt completes.
        this.joinQueue.push({ lobbyId, resolve, reject });
        console.log(`Lobby ${lobbyId}: Join attempt queued due to ongoing attempt.`);
        return;
      }

      // If no attempt is in progress, start a new one.
      const joinPromise = this.processJoinAttempt(lobbyId);
      this.activeJoinAttempts.set(lobbyId, joinPromise);

      joinPromise
        .then(success => {
          resolve(success);
          this.handleAttemptCompletion(lobbyId, success, null);
        })
        .catch(error => {
          reject(error);
          this.handleAttemptCompletion(lobbyId, false, error);
        });
    });
  }

  private async processJoinAttempt(lobbyId: LobbyId): Promise<boolean> {
    console.log(`Lobby ${lobbyId}: Starting join attempt...`);
    try {
      // Simulate the actual API call to join the lobby
      // In a real application, this would be an asynchronous network request.
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network latency

      // Mocking success/failure for demonstration
      const success = Math.random() > 0.2; // 80% chance of success

      if (success) {
        console.log(`Lobby ${lobbyId}: Join attempt successful.`);
        return true;
      } else {
        throw new Error("Failed to join lobby (simulated error).");
      }
    } catch (error) {
      console.error(`Lobby ${lobbyId}: Join attempt failed.`, error);
      throw error; // Re-throw to be caught by the promise chain
    }
  }

  private handleAttemptCompletion(lobbyId: LobbyId, success: boolean, error: Error | null) {
    this.activeJoinAttempts.delete(lobbyId); // Remove from active attempts

    // Process the next queued attempt for this lobby, if any
    const nextAttempt = this.joinQueue.find(attempt => attempt.lobbyId === lobbyId);
    if (nextAttempt) {
      const queueIndex = this.joinQueue.findIndex(attempt => attempt.lobbyId === lobbyId);
      this.joinQueue.splice(queueIndex, 1); // Remove from queue

      console.log(`Lobby ${lobbyId}: Processing next queued join attempt.`);
      this.processJoinAttempt(lobbyId)
        .then(nextSuccess => nextAttempt.resolve(nextSuccess))
        .catch(nextError => nextAttempt.reject(nextError));
    } else {
      // If no more queued attempts for this lobby, check if there are other lobbies to process
      this.processNextQueuedLobby();
    }
  }

  private async processNextQueuedLobby() {
    if (this.isProcessingQueue || this.joinQueue.length === 0) {
      return;
    }

    this.isProcessingQueue = true;
    const nextAttempt = this.joinQueue.shift(); // Get the next attempt from the queue

    if (nextAttempt) {
      console.log(`Processing next queued attempt for Lobby ${nextAttempt.lobbyId}`);
      try {
        const success = await this.processJoinAttempt(nextAttempt.lobbyId);
        nextAttempt.resolve(success);
      } catch (error) {
        nextAttempt.reject(error as Error);
      } finally {
        this.isProcessingQueue = false;
        // After processing one, immediately check if there are more in the queue.
        this.processNextQueuedLobby();
      }
    } else {
      this.isProcessingQueue = false;
    }
  }
}

// Example Usage:
/*
const joinHandler = new ConcurrentJoinHandler();

// Simulate multiple users trying to join the same lobby concurrently
const lobbyId1: LobbyId = "lobby-123";

joinHandler.attemptJoin(lobbyId1)
  .then(success => console.log(`User 1: Joined lobby ${lobbyId1}?`, success))
  .catch(error => console.error(`User 1: Error joining lobby ${lobbyId1}`, error));

joinHandler.attemptJoin(lobbyId1)
  .then(success => console.log(`User 2: Joined lobby ${lobbyId1}?`, success))
  .catch(error => console.error(`User 2: Error joining lobby ${lobbyId1}`, error));

joinHandler.attemptJoin(lobbyId1)
  .then(success => console.log(`User 3: Joined lobby ${lobbyId1}?`, success))
  .catch(error => console.error(`User 3: Error joining lobby ${lobbyId1}`, error));

// Simulate joining a different lobby
const lobbyId2: LobbyId = "lobby-456";
joinHandler.attemptJoin(lobbyId2)
  .then(success => console.log(`User 4: Joined lobby ${lobbyId2}?`, success))
  .catch(error => console.error(`User 4: Error joining lobby ${lobbyId2}`, error));

*/