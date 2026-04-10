import { useSelector } from 'react-redux';

/**
 * Custom hook to access network and sync status
 * Returns object with:
 * - isOnline: boolean - whether device is connected to internet
 * - isSyncing: boolean - whether sync is in progress
 * - pendingCount: number - count of items pending sync
 * - failedCount: number - count of items that failed to sync
 * - lastSyncTime: timestamp - when last sync occurred
 */
export const useNetworkStatus = () => {
  const sync = useSelector((state) => state.sync);

  return {
    isOnline: sync.isOnline,
    isSyncing: sync.isSyncing,
    pendingCount: sync.pendingCount,
    failedCount: sync.failedCount,
    lastSyncTime: sync.lastSyncTime,
  };
};

export default useNetworkStatus;
