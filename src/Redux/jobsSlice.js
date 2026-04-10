import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiService } from '../services/apiService';
import { offlineStorage } from '../services/offlineStorage';

// Async thunks
export const fetchJobs = createAsyncThunk(
  'jobs/fetchJobs',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get('/api/v1/jobs');
      // Handle both structured { jobs: [...] } and direct array responses
      let jobsList = response.data.data;
      if (jobsList && typeof jobsList === 'object' && jobsList.jobs) {
        jobsList = jobsList.jobs;
      } else if (!Array.isArray(jobsList)) {
        jobsList = [];
      }
      
      // Save to offline storage for sync
      await offlineStorage.saveJobs(jobsList);
      return jobsList;
    } catch (error) {
      // If offline, return locally stored jobs
      const localJobs = await offlineStorage.getJobs();
      if (localJobs.length > 0) {
        return localJobs;
      }
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchJobDetails = createAsyncThunk(
  'jobs/fetchJobDetails',
  async (jobId, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/api/v1/job-details/${jobId}`);
      // Handle both nested and direct responses
      let jobData = response.data.data;
      if (jobData && typeof jobData === 'object' && jobData.data && !jobData.id) {
        jobData = jobData.data;
      }
      
      // Ensure status is valid
      if (!jobData.status) {
        jobData.status = 'open';
      }
      
      await offlineStorage.saveJobDetail(jobId, jobData);
      return { jobId, data: jobData };
    } catch (error) {
      // Try local storage
      const localJob = await offlineStorage.getJobDetail(jobId);
      if (localJob) {
        return { jobId, data: localJob };
      }
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createJob = createAsyncThunk(
  'jobs/createJob',
  async (jobData, { rejectWithValue, dispatch }) => {
    try {
      
      const response = await apiService.post('/api/v1/jobs', jobData);
      
      
      // Extract job data from response - handle nested structure
      let jobDataFromResponse = response.data;
      if (jobDataFromResponse.data) {
        jobDataFromResponse = jobDataFromResponse.data;
      }
      
      // Ensure status field has a valid value (API doesn't return status on create, use default)
      if (!jobDataFromResponse.status) {
        jobDataFromResponse.status = 'open';
      }
      
      const jobWithSync = { 
        ...jobDataFromResponse, 
        syncStatus: 'synced',
        localId: jobData.localId 
      };
      
      
      // Create sync data without fields API doesn't accept
      const { status, syncStatus, id, _id, localId, createdAt, ...syncData } = jobWithSync;
      
      await offlineStorage.addJobToSyncQueue({
        action: 'create',
        data: syncData, // Only send: title, description, clientJobId, location, budget
        status: 'synced',
        timestamp: Date.now(),
      });
     
      return jobWithSync;
    } catch (error) {
      
      
      // Save to sync queue for retry and still return the job so it appears in UI as pending
      const jobWithSync = { 
        ...jobData, 
        syncStatus: 'pending', 
        status: 'open', // For UI only, not sent to API
        id: `local_${Date.now()}`, // Temporary ID for offline job
        _id: `local_${Date.now()}`, // Use both id and _id
        createdAt: new Date().toISOString(),
      };
      
      // Create sync data without fields API doesn't accept
      const { status, syncStatus, id, _id, createdAt, ...syncData } = jobWithSync;
      
      await offlineStorage.addJobToSyncQueue({
        action: 'create',
        data: syncData, // Only send: title, description, clientJobId, location, budget
        status: 'pending',
        error: error.message,
        timestamp: Date.now(),
      });
      
      // Return the job data so it gets added to Redux state (with status for UI)
      return jobWithSync;
    }
  }
);

export const updateJob = createAsyncThunk(
  'jobs/updateJob',
  async ({ jobId, jobData }, { rejectWithValue }) => {
    try {
      // Remove fields that API doesn't accept
      const { status, syncStatus, id, _id, createdAt, ...updatePayload } = jobData;
      
      
      const response = await apiService.put(`/api/v1/jobs/${jobId}`, updatePayload);
      
      // Ensure status is set in response
      let jobDataFromResponse = response.data;
      if (jobDataFromResponse.data) {
        jobDataFromResponse = jobDataFromResponse.data;
      }
      if (!jobDataFromResponse.status) {
        jobDataFromResponse.status = 'open';
      }
      
      // Remove fields that shouldn't be synced
      const { status: s, syncStatus: ss, id: i, _id: id_, createdAt: ca, ...updateSyncData } = jobDataFromResponse;
      
      await offlineStorage.addJobToSyncQueue({
        action: 'update',
        jobId,
        data: updateSyncData,
        status: 'synced',
        timestamp: Date.now(),
      });
      return { jobId, data: jobDataFromResponse };
    } catch (error) {
      
      
      // Return the job with pending status so it updates in UI
      const jobWithSync = {
        ...jobData,
        id: jobId,
        _id: jobId,
        syncStatus: 'pending',
      };
      
      // Remove fields that shouldn't be synced
      const { status: st, syncStatus: ss2, id: i2, _id: id_2, createdAt: ca2, ...updateSyncData } = jobWithSync;
      
      await offlineStorage.addJobToSyncQueue({
        action: 'update',
        jobId,
        data: updateSyncData,
        status: 'pending',
        error: error.message,
        timestamp: Date.now(),
      });
      
      // Return the data so it shows as pending in the UI
      return { jobId, data: jobWithSync };
    }
  }
);

const initialState = {
  jobs: [],
  jobDetails: {}, // { jobId: jobData }
  loading: false,
  error: null,
  syncQueue: [], // Jobs pending sync
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    addJobToSyncQueue: (state, action) => {
      state.syncQueue.push(action.payload);
    },
    removeJobFromSyncQueue: (state, action) => {
      state.syncQueue = state.syncQueue.filter(
        item => item.jobId !== action.payload
      );
    },
    setLocalJobs: (state, action) => {
      state.jobs = action.payload;
    },
    addLocalJob: (state, action) => {
      state.jobs.push(action.payload);
    },
    updateLocalJob: (state, action) => {
      const index = state.jobs.findIndex(j => j.id === action.payload.id || j._id === action.payload.id);
      if (index !== -1) {
        state.jobs[index] = action.payload;
      }
    },
    updateJobDetail: (state, action) => {
      const { jobId, data } = action.payload;
      if (jobId && data) {
        state.jobDetails[jobId] = data;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch Jobs
    builder.addCase(fetchJobs.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchJobs.fulfilled, (state, action) => {
      state.loading = false;
      state.jobs = action.payload;
    });
    builder.addCase(fetchJobs.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Fetch Job Details
    builder.addCase(fetchJobDetails.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(fetchJobDetails.fulfilled, (state, action) => {
      state.loading = false;
      state.jobDetails[action.payload.jobId] = action.payload.data;
    });
    builder.addCase(fetchJobDetails.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Create Job
    builder.addCase(createJob.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(createJob.fulfilled, (state, action) => {
      state.loading = false;
      state.jobs.push(action.payload);
    });
    builder.addCase(createJob.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
      // Note: rejected jobs are still added to state via fulfilled since we return the data
    });

    // Update Job
    builder.addCase(updateJob.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(updateJob.fulfilled, (state, action) => {
      state.loading = false;
      const jobId = action.payload.jobId;
      // Find by both id and _id to handle both formats
      const index = state.jobs.findIndex(j => j.id === jobId || j._id === jobId);
      if (index !== -1) {
        state.jobs[index] = action.payload.data;
      }
      state.jobDetails[jobId] = action.payload.data;
    });
    builder.addCase(updateJob.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
  },
});

export const { 
  addJobToSyncQueue, 
  removeJobFromSyncQueue,
  setLocalJobs,
  addLocalJob,
  updateLocalJob,
  updateJobDetail,
} = jobsSlice.actions;
export default jobsSlice.reducer;
