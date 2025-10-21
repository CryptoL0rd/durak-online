// Placeholder for notifications service
export const useNotification = () => {
  return (message: string, type: 'success' | 'error' | 'info') => {
    console.log(`[Notification - ${type}]: ${message}`);
  };
};