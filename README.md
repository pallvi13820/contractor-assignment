# Contractor App - Architecture & Technical Documentation

## Overview

Contractor is a mobile-first React Native application designed for contractors to manage jobs, client information, notes, and multimedia content. The app implements an **offline-first architecture** with sophisticated sync mechanisms to ensure data consistency across online and offline scenarios.

**Key Features:**
- Job management with real-time creation/editing
- Client relationship management
- Note-taking and multimedia support
- Offline functionality with automatic sync
- Real-time UI updates without manual refresh
- Secure authentication with Firebase

---

## 1. App Architecture

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Contractor Mobile App                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────┐         ┌────────────────────┐        │
│  │  UI Layer        │         │  Redux Store       │        │
│  │  (Screens)       │◄────────┤  (State Mgmt)      │        │
│  └──────────────────┘         └────────────────────┘        │
│           │                            │                    │
│           ▼                            ▼                    │
│  ┌──────────────────┐         ┌────────────────────┐        │
│  │  Navigation      │         │  Services Layer    │        │
│  │  (React Nav)     │         │  (API, Storage)    │        │
│  └──────────────────┘         └────────────────────┘        │
│           │                            │                    │
│           └────────────────┬───────────┘                    │
│                            ▼                                │
│            ┌────────────────────────────┐                   │
│            │   Network & Storage        │                   │
│            │   Handler                  │                   │
│            │   (Online/Offline Logic)   │                   │
│            └────────────────────────────┘                   │
│                     │        │                              │
│         ┌───────────┘        └────────────┐                 │
│         ▼                                  ▼                │
│    ┌─────────────┐              ┌────────────────┐          │
│    │  AsyncStor.│              │  Firebase API  │           │
│    │  (Local DB)│              │  (Remote)      │           │
│    └─────────────┘              └────────────────┘          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Folder Structure

```
src/
├── Screens/
│   ├── LandingScreen/
│   │   ├── SplashScreen.js       # Auth check & redirect
│   │   ├── LoginScreen.js         # User authentication
│   │   ├── Signup.js              # Registration
│   │   └── WelcomeScreen.js       # Onboarding
│   └── DashboardScreens/
│       ├── Home.js                # Job list display
│       ├── CreateJob.js           # Job creation/editing with date picker
│       ├── Job.js                 # Job details & notes
│       ├── Notes.js               # Notes management
│       └── Video.js               # Video/multimedia handling
├── Redux/
│   ├── Store.js                   # Redux store configuration
│   ├── RootReducer.js             # Root reducer
│   ├── jobsSlice.js               # Jobs state & async thunks
│   ├── authSlice.js               # Authentication state
│   ├── notesSlice.js              # Notes state
│   └── syncSlice.js               # Sync status tracking
├── Navigation/
│   ├── index.js                   # Navigation config
│   └── RootNavigation.js          # Auth-aware navigation
├── services/
│   ├── apiService.js              # HTTP client with retry logic
│   ├── networkService.js          # Network status monitoring
│   ├── offlineStorage.js          # AsyncStorage wrapper
│   ├── secureStorage.js           # Secure token storage
│   └── syncManager.js             # Background sync orchestrator
├── hooks/
│   └── useNetworkStatus.js        # Custom hook for connectivity
├── components/
│   ├── NetworkStatusIndicator.js  # Offline badge
│   └── Global/
│       └── GlobalImg.js           # Image imports
└── utils/
    ├── offlineHelpers.js          # Utility functions
    └── ... (other utilities)
```

### 1.3 Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **UI Framework** | React Native 0.84.1 | Cross-platform mobile |
| **State Management** | Redux Toolkit 2.11.2 | Centralized state |
| **Navigation** | React Navigation 7.x | Screen routing |
| **Local Storage** | AsyncStorage 1.21.0 | Persistent database |
| **Date Picker** | @react-native-community/datetimepicker 9.1.0 | Date selection |
| **Authentication** | Firebase Auth 23.8.8 | User management |
| **Network Status** | NetInfo 11.0.0 | Connectivity detection |
| **HTTP Client** | Axios (via apiService) | API requests |
| **Icons** | React Native Vector Icons 10.3.0 | UI icons |

---

## 2. Local Storage Strategy

### 2.1 Storage Layers

```
┌─────────────────────────────────────┐
│    Secure Storage (Encrypted)       │
│    - Auth tokens                    │
│    - User credentials               │
├─────────────────────────────────────┤
│    AsyncStorage (Key-Value Store)   │
│    - Jobs                           │
│    - Notes                          │
│    - Sync Queue                     │
│    - User profile cache             │
├─────────────────────────────────────┤
│    Redux (In-Memory)                │
│    - Current jobs list              │
│    - Active UI state                │
│    - Network status                 │
└─────────────────────────────────────┘
```

### 2.2 Data Storage Schema

#### **Jobs Storage**
```javascript
// Key: '@contractor_jobs'
[
  {
    _id: "mongo_id",
    title: "Kitchen Renovation",
    clientJobId: "client_123",
    description: "...",
    budget: 5000,
    location: "San Francisco",
    startDate: "2026-04-15",
    status: "open",  // Local only (not synced)
    syncStatus: "synced" | "pending" | "failed",
    createdAt: "2026-04-10T...",
  }
]
```

#### **Notes Storage**
```javascript
// Key: '@contractor_notes'
{
  "job_id_1": [
    {
      _id: "note_id",
      text: "Client wants changes",
      clientNoteId: "unique_id",
      syncStatus: "synced",
      createdAt: "2026-04-10T..."
    }
  ]
}
```

#### **Sync Queue Storage**
```javascript
// Key: '@contractor_sync_queue'
{
  jobs: [
    {
      action: "create" | "update",
      data: { ...jobData },  // No status, id, _id fields
      status: "pending" | "synced" | "failed",
      error: "Optional error message",
      timestamp: 1712756400000,
      retries: 0
    }
  ],
  notes: [
    // Similar structure
  ]
}
```

### 2.3 Storage Management

**offlineStorage.js** provides the abstraction layer:
- `saveJobs(jobs)` - Save jobs list
- `getJobs()` - Retrieve jobs
- `saveJobDetail(jobId, jobData)` - Cache job details
- `addJobToSyncQueue(syncItem)` - Queue for sync
- `getJobSyncQueue()` - Retrieve pending jobs
- `addNoteToSyncQueue(syncItem)` - Queue notes for sync

---

## 3. Sync Approach

### 3.1 Sync Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│              User Action (Create/Edit Job)              │
└──────────────────┬──────────────────────────────────────┘
                   ▼
        ┌──────────────────────┐
        │ Is Network Online?   │
        └──────┬───────────┬───┘
        YES    │           │    NO
        ▼      ▼           ▼
     ┌────┐   ┌──────────────────┐
     │API │   │ Save Locally      │
     └────┘   │ Set Status:       │
        │      │ "pending"         │
        ▼      └──┬────────────────┘
    ┌─────────┐   │
    │Success? │   │
    └────┬────┘   │
    YES  │   NO   │
       ▼ ▼        ▼
    ┌───────┐  ┌──────────────┐
    │Upd    │  │Save to Sync  │
    │Redux  │  │Queue (retry) │
    │Status:│  │Status:       │
    │✓      │  │"pending"     │
    │synced │  └──────────────┘
    └───────┘         │
       ▲              ▼
       └──────────────┘
              │
              ▼
    ┌──────────────────────┐
    │ Notify UI            │
    │ (Real-time update)   │
    └──────────────────────┘
```

### 3.2 Redux Thunks & Reducers

#### **Create Job Flow**

```javascript
// 1. User dispatches createJob(jobData)
dispatch(createJob({
  title: "Kitchen Renovation",
  clientJobId: "client_123",
  budget: 5000,
  ...
}))

// 2. Thunk attempts API call
try {
  const response = await apiService.post('/api/v1/jobs', jobData);
  // Extract response
  const jobWithSync = {
    ...response.data.data,
    status: 'open',           // Add local status
    syncStatus: 'synced'      // Mark as synced
  };
  // Save to sync queue (for reference)
  await offlineStorage.addJobToSyncQueue({
    action: 'create',
    data: jobData,            // NO status/id fields
    status: 'synced'
  });
  return jobWithSync;
} catch (error) {
  // Save locally with pending status
  const jobWithSync = {
    ...jobData,
    id: `local_${Date.now()}`,
    status: 'open',           // For UI
    syncStatus: 'pending'     // For tracking
  };
  // Save to sync queue for retry
  await offlineStorage.addJobToSyncQueue({
    action: 'create',
    data: jobData,            // NO id/status fields
    status: 'pending',
    error: error.message
  });
  return jobWithSync;  // Still return so UI updates
}

// 3. Reducer handles fulfilled/rejected
builder.addCase(createJob.fulfilled, (state, action) => {
  state.loading = false;
  state.jobs.push(action.payload);  // Add to list immediately
});
```

#### **Update Job Flow**

```javascript
// Similar structure but:
// - Finds job by _id (MongoDB ID)
// - Removes status, id, _id from sync data
// - Updates existing job in Redux
```

### 3.3 Background Sync Manager

**syncManager.js** runs periodically to retry failed syncs:

```javascript
export const syncPendingItems = async () => {
  // 1. Get all pending items from sync queue
  const jobSyncQueue = await offlineStorage.getJobSyncQueue();
  const noteSyncQueue = await offlineStorage.getNoteSyncQueue();
  
  // 2. Filter items with status: 'pending'
  const pendingJobs = jobSyncQueue.filter(item => item.status === 'pending');
  const pendingNotes = noteSyncQueue.filter(item => item.status === 'pending');
  
  // 3. Retry each pending item
  for (const item of pendingJobs) {
    try {
      if (item.action === 'create') {
        // POST /api/v1/jobs with item.data
        const response = await apiService.post('/api/v1/jobs', item.data);
        // Update status to 'synced'
        await updateSyncItemStatus(item.id, 'synced');
      } else if (item.action === 'update') {
        // PUT /api/v1/jobs/{jobId} with item.data
        const response = await apiService.put(
          `/api/v1/jobs/${item.jobId}`,
          item.data
        );
        await updateSyncItemStatus(item.id, 'synced');
      }
    } catch (error) {
      // Update error message if retries exceeded, mark as 'failed'
      if (item.retries > MAX_RETRIES) {
        await updateSyncItemStatus(item.id, 'failed', error.message);
      } else {
        item.retries++;
      }
    }
  }
};
```

### 3.4 Sync Status Indicators

| Status | Meaning | UI Display | Action |
|--------|---------|-----------|--------|
| **synced** | Successfully uploaded to server | ✓ Green checkmark | None |
| **pending** | Waiting to sync (no network or error) | ⌛ Clock icon | Will retry automatically |
| **failed** | Multiple retries failed | ✗ Red cross | Manual retry needed |

---

## 4. Offline Scenarios Handling

### 4.1 Scenario: Create Job While Offline

**Flow:**
1. User clicks "Create Job" with no network
2. App shows: "You are Offline" alert
3. User confirms to save locally
4. Job is created with:
   - `_id`: `local_${timestamp}`
   - `syncStatus`: `pending` 
   - `status`: `open` (for UI)
5. Redux state updates immediately
6. Home screen shows job with pending indicator
7. Job saved to AsyncStorage sync queue

**Resolution:**
- When network restored, `syncManager` automatically retries
- Successful retry updates job with real `_id` from server
- Redux state updates, UI reflects server data

### 4.2 Scenario: Edit Job While Offline

**Flow:**
1. User loads previously cached job
2. Makes edits with no network
3. Changes saved to AsyncStorage with `syncStatus: pending`
4. Redux updates immediately

**Conflict Scenario:**
- If same job was edited online by someone else:
  - Server version wins (FIFO sync)
  - User's offline changes overwrite server (current limitation)

### 4.3 Scenario: Add Note While Offline

**Flow:**
1. Similar to job creation
2. Note saved with `syncStatus: pending`
3. Redux `notesState[jobId]` updates immediately
4. Job.js screen re-renders automatically

### 4.4 Network Status Monitoring

```javascript
// useNetworkStatus.js - Custom hook
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  
  useEffect(() => {
    // Subscribe to network state updates
    const unsubscribe = NetInfo.addEventListener(state => {
      const online = state.isConnected && state.isInternetReachable;
      setIsOnline(online);
      
      // If coming online, trigger sync
      if (online) {
        syncPendingItems();
      }
    });
    
    return unsubscribe;
  }, []);
  
  return { isOnline, pendingCount };
};
```

**UI Indicators:**
- Top banner shows "Offline" with red dot
- Pending count displayed: "3 pending items"
- Buttons disabled when offline (where applicable)

---

## 5. Failure & Retry Handling

### 5.1 Failure Scenarios

| Scenario | Current Handling | User Experience |
|----------|------------------|------------------|
| **API Error** | Save to sync queue with error | Item shows as pending, auto-retry |
| **Network Timeout** | Treat as offline, save locally | Transparent, retries when online |
| **Invalid Data** | API rejects (e.g., "status not allowed") | Shows alert, data removed from sync |
| **Auth Token Expired** | Firebase handles refresh | User re-authenticates |
| **Conflict (same job edited)** | Server version takes precedence | User's changes overwritten (see improvements) |

### 5.2 Retry Logic

```javascript
// Automatic retry strategy
const MAX_RETRIES = 3;
const RETRY_DELAY = 5000; // 5 seconds

// In syncManager.js
for (const item of pendingItems) {
  // Check if max retries exceeded
  if (item.retries >= MAX_RETRIES) {
    updateSyncItemStatus(item.id, 'failed');
    continue;
  }
  
  try {
    await sendToAPI(item);
    updateSyncItemStatus(item.id, 'synced');
  } catch (error) {
    item.retries++;
    
    // Exponential backoff
    const backoffDelay = RETRY_DELAY * Math.pow(2, item.retries);
    setTimeout(() => {
      // Retry next iteration
    }, backoffDelay);
  }
}
```

### 5.3 Error Logging

```javascript
// Error captured and stored
{
  action: 'create',
  data: { ...jobData },
  status: 'failed',
  error: 'status is not allowed',    // API message
  lastError: '2026-04-10T12:30:00Z',
  retries: 3,
  timestamp: 1712756400000
}
```

### 5.4 Manual Recovery

Users can:
1. View failed syncs (Dashboard improvements needed)
2. Edit and re-submit failed items
3. Delete failed local items
4. Check back online status

---

## 6. Known Limitations

### 6.1 Current Limitations

| Issue | Impact | Workaround |
|-------|--------|-----------|
| **Conflicting Edits** | If user edits offline, then same job edited online, offline changes overwrite server | Manual intervention needed; implement server-side conflict resolution |
| **Status Field** | Status is local only, not synced to server | Status resets on app restart (server doesn't persist it) |
| **Video Upload** | Large file uploads may fail or be incomplete | Implement chunked upload for production |
| **No Real-time Collaboration** | Multiple users can't see changes in real-time | Would require WebSocket/Firebase Realtime |
| **Device Storage Limit** | Large number of jobs can consume device storage | Implement pagination/archiving |
| **No End-to-End Encryption** | Sensitive data stored unencrypted locally | Add encryption for production |
| **Sync Visibility** | Users can't see detailed sync progress | Add sync queue UI with retry options |

### 6.2 Scaling Issues

- AsyncStorage has ~5-10MB limit per app
- No collection indexing for faster queries
- No full-text search capability
- Sync queue grows unbounded without cleanup

---

## 7. Production Improvements

### 7.1 Conflict Resolution Strategy

```javascript
// Implement Last-Write-Wins (LWW) with server timestamp
{
  version: 1,
  lastModified: "2026-04-10T12:00:00Z",
  modifiedBy: "user_id"
}

// Or implement Operational Transformation (OT) for real-time collab
// Or use CRDTs (Conflict-free Replicated Data Types)
```

### 7.2 Enhanced Error Recovery

```javascript
// Add user-facing sync queue UI
- Show items waiting to sync
- Allow manual retry per item
- Show error details
- Option to discard or edit failed items
```

### 7.3 Data Encryption

```javascript
// Encrypt sensitive data at rest
import EncryptedStorage from 'react-native-encrypted-storage';

await EncryptedStorage.setItem(
  'contractor_jobs',
  JSON.stringify(jobs)
);
```

### 7.4 Improved Logging & Analytics

```javascript
// Track sync performance
{
  syncDuration: 2341,     // ms
  itemsAttempted: 5,
  itemsSucceeded: 4,
  itemsFailed: 1,
  timestamp: "2026-04-10T12:00:00Z"
}
```

### 7.5 Background Sync Service

```javascript
// Use React Native Background Task or Firebase Cloud Messaging
// to trigger sync even when app is closed
```

### 7.6 Incremental Sync

```javascript
// Instead of syncing everything, only sync changed fields
{
  action: 'update',
  jobId: 'mongo_id',
  changes: {
    title: "Updated Title",    // Only changed fields
    budget: 6000
  },
  timestamp: "2026-04-10T12:00:00Z"
}
```

### 7.7 Server-Side Improvements

```
- Implement Event Sourcing for audit trail
- Add timestamp versioning to detect conflicts
- Implement webhooks for real-time server → client updates
- Add API rate limiting and backoff recommendations
- Implement GraphQL subscriptions for real-time data
```

### 7.8 UI/UX Improvements

- Explicit "Sync Now" button
- Detailed sync queue status page
- Per-item retry controls
- Undo functionality for offline changes
- Delta viewing (show what changed)
- Offline-first mode toggle

### 7.9 Testing Infrastructure

```javascript
// Add comprehensive offline tests
- Create job offline → online → verify sync
- Edit while offline then online
- Network loss during sync
- Device storage pressure scenarios
- Clock skew handling
```

### 7.10 Performance Optimization

- Lazy load job details
- Pagination for job list (don't load all at once)
- Indexed AsyncStorage queries
- Debounce rapid edits
- Cache invalidation strategy
- Memory profiling and leaks

---

## 8. Development Guide

### 8.1 Running the App

```bash
# Start Metro bundler
npm start -- --reset-cache

# In another terminal - Android
npm run android

# Or iOS
npm run ios
```

### 8.2 Testing Offline Features

```bash
# Use Android emulator to simulate offline
# Settings > Network > Airplane Mode

# Or use development menu:
# Ctrl+M (Android) → Network Mode → Offline
```

### 8.3 Debugging Sync

```javascript
// Check AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

const keys = await AsyncStorage.getAllKeys();
const storage = await AsyncStorage.multiGet(keys);
console.log('All Storage:', storage);

// Check Redux state
import { store } from './src/Redux/Store';
console.log('Redux State:', store.getState());

// Monitor network status
NetInfo.fetch().then(state => {
  console.log('Network:', state);
});
```

### 8.4 API Debugging

```javascript
// Use api interceptors to log all requests
apiService.interceptors.response.use(
  response => {
    console.log('📤 API Response:', response);
    return response;
  },
  error => {
    console.log('❌ API Error:', error.response);
    return Promise.reject(error);
  }
);
```

---

## 9. Architecture Decisions & Rationale

### Why Offline-First?

1. **User Experience**: App works immediately, no loading screens
2. **Reliability**: Functions regardless of network
3. **Performance**: Local reads are instant
4. **Reduced Bandwidth**: Only sends deltas when online

### Why Redux + AsyncStorage?

- **Redux**: Single source of truth for UI state
- **AsyncStorage**: Simple, device-native persistence
- **Combination**: Fast UI updates + persistent data

### Why Custom Sync Manager?

- **Control**: Customize retry logic for business needs
- **Visibility**: Track what's pending and why
- **Flexibility**: Add features like resumable uploads

---

## 10. Support & Contact

For issues, improvements, or questions:
- Check Redux DevTools for state debugging
- Review console logs with `[SyncManager]`, `[CreateJob]` prefixes
- Test with network disabled to verify offline behavior

---

**Last Updated:** April 10, 2026  
**App Version:** 1.0.0  
**Architecture Version:** 1.0 (Offline-First Pattern)
