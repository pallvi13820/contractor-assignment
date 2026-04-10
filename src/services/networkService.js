import NetInfo from '@react-native-community/netinfo';
import { syncManager } from './syncManager';
import { setOnlineStatus } from '../Redux/syncSlice';

let unsubscribe = null;
let dispatch = null;

export const networkService = {
  initialize(reduxDispatch) {
    dispatch = reduxDispatch;
    

    // Subscribe to network state changes
    unsubscribe = NetInfo.addEventListener((state) => {
      const isOnline = state.isConnected && state.isInternetReachable;
      console.log('Network state changed:', {
        isConnected: state.isConnected,
        isInternetReachable: state.isInternetReachable,
        isOnline,
      });

      // Dispatch online status using proper Redux action
      dispatch(setOnlineStatus(isOnline));

      // If came online, trigger sync
      if (isOnline) {
        
        syncManager.syncAll(dispatch);
      } else {
        console.log('Device went offline');
      }
    });

    // Check current status
    this.checkCurrentStatus();
  },

  async checkCurrentStatus() {
    try {
      const state = await NetInfo.fetch();
      const isOnline = state.isConnected && state.isInternetReachable;
      console.log('[networkService] Current status:', { isOnline, state });

      if (dispatch) {
        dispatch(setOnlineStatus(isOnline));
      }
    } catch (error) {
      console.error(' Error checking network status:', error);
    }
  },

  cleanup() {
    console.log('Cleaning up network listener...');
    if (unsubscribe) {
      unsubscribe();
    }
  },

  async isOnline() {
    try {
      const state = await NetInfo.fetch();
      return state.isConnected && state.isInternetReachable;
    } catch (error) {
      console.error('Error checking online status:', error);
      return false;
    }
  },
};
