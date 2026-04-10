import { Alert } from 'react-native';

/**
 * Helper to show offline warning when user tries to perform online-only actions
 */
export const showOfflineWarning = () => {
  Alert.alert(
    'You are Offline',
    'This action requires an internet connection. Your changes will sync automatically once you are back online.',
    [{ text: 'OK', onPress: () => {} }]
  );
};

/**
 * Helper to show sync status notification
 */
export const showSyncStatus = (pendingCount, failedCount) => {
  if (failedCount > 0) {
    Alert.alert(
      'Sync Issues',
      `${failedCount} item(s) failed to sync. ${pendingCount} item(s) pending. Will retry when online.`,
      [{ text: 'OK', onPress: () => {} }]
    );
  } else if (pendingCount > 0) {
    Alert.alert(
      'Syncing Data',
      `${pendingCount} item(s) pending sync. Will sync when online.`,
      [{ text: 'OK', onPress: () => {} }]
    );
  }
};

/**
 * Check if action can be performed based on network status
 * Use before API calls that require connection
 */
export const canPerformOnlineAction = (isOnline, showWarning = true) => {
  if (!isOnline && showWarning) {
    showOfflineWarning();
    return false;
  }
  return isOnline;
};

/**
 * Format bytes to human readable size
 */
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default {
  showOfflineWarning,
  showSyncStatus,
  canPerformOnlineAction,
  formatFileSize,
};
