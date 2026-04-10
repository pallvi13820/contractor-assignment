import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isOnline: true,
  isSyncing: false,
  lastSyncTime: null,
  syncQueue: [], // { id, type, data, status, error, retries }
  pendingCount: 0,
  failedCount: 0,
};

const syncSlice = createSlice({
  name: 'sync',
  initialState,
  reducers: {
    setOnlineStatus: (state, action) => {
      state.isOnline = action.payload;
    },
    setIsSyncing: (state, action) => {
      state.isSyncing = action.payload;
    },
    setLastSyncTime: (state, action) => {
      state.lastSyncTime = action.payload;
    },
    addToSyncQueue: (state, action) => {
      state.syncQueue.push({
        ...action.payload,
        status: 'pending',
        retries: 0,
        createdAt: Date.now(),
      });
      state.pendingCount += 1;
    },
    updateSyncQueueItem: (state, action) => {
      const { id, status, error, retries } = action.payload;
      const item = state.syncQueue.find(i => i.id === id);
      if (item) {
        item.status = status;
        if (error) item.error = error;
        if (retries !== undefined) item.retries = retries;
        
        // Update counts
        if (status === 'synced') {
          if (item.status === 'pending') state.pendingCount -= 1;
          if (item.status === 'failed') state.failedCount -= 1;
        } else if (status === 'failed') {
          if (item.status === 'pending') {
            state.pendingCount -= 1;
            state.failedCount += 1;
          }
        }
      }
    },
    removeSyncQueueItem: (state, action) => {
      const id = action.payload;
      const item = state.syncQueue.find(i => i.id === id);
      if (item) {
        if (item.status === 'pending') state.pendingCount -= 1;
        if (item.status === 'failed') state.failedCount -= 1;
      }
      state.syncQueue = state.syncQueue.filter(i => i.id !== id);
    },
    clearSyncQueue: (state) => {
      state.syncQueue = [];
      state.pendingCount = 0;
      state.failedCount = 0;
    },
    setSyncCounts: (state, action) => {
      const { pending, failed } = action.payload;
      state.pendingCount = pending;
      state.failedCount = failed;
    },
  },
});

export const {
  setOnlineStatus,
  setIsSyncing,
  setLastSyncTime,
  addToSyncQueue,
  updateSyncQueueItem,
  removeSyncQueueItem,
  clearSyncQueue,
  setSyncCounts,
} = syncSlice.actions;

export default syncSlice.reducer;
