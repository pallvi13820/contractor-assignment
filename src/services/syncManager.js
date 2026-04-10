import { apiService } from './apiService';
import { offlineStorage } from './offlineStorage';

const MAX_RETRIES = 3;
const RETRY_DELAY = 5000; // 5 seconds

export const syncManager = {
  isSyncing: false,

  async syncAll(dispatch) {
    if (this.isSyncing) return;
    this.isSyncing = true;

    try {
      dispatch({ type: 'sync/setIsSyncing', payload: true });

      // Sync jobs, notes, and videos in parallel
      await Promise.all([
        this.syncJobs(dispatch),
        this.syncNotes(dispatch),
        this.syncVideos(dispatch),
      ]);

      dispatch({
        type: 'sync/setLastSyncTime',
        payload: Date.now(),
      });
    } catch (error) {
      console.error('Sync error:', error);
    } finally {
      this.isSyncing = false;
      dispatch({ type: 'sync/setIsSyncing', payload: false });
    }
  },

  async syncJobs(dispatch) {
    try {
      let queue = await offlineStorage.getJobSyncQueue();
      
      for (const item of queue) {
        if (item.status === 'synced') {
          await offlineStorage.removeJobFromSyncQueue(item.id);
          continue;
        }

        try {
          const { action, data, jobId } = item;
          let response;

          if (action === 'create') {
            const jobDataToSend = { ...data };
            delete jobDataToSend.syncStatus;
            delete jobDataToSend.localId;
            response = await apiService.post('/api/v1/jobs', jobDataToSend);
            // Update local job with server ID
            if (data.localId) {
              await offlineStorage.updateJobLocally(data.localId, {
                id: response.data.id,
              });
            }
          } else if (action === 'update') {
            const jobDataToSend = { ...data };
            // Remove fields that API doesn't accept
            delete jobDataToSend.syncStatus;
            delete jobDataToSend.id;
            delete jobDataToSend._id;
            delete jobDataToSend.status;
            delete jobDataToSend.createdAt;
            delete jobDataToSend.updatedAt;
            delete jobDataToSend.localId;
            
            response = await apiService.put(
              `/api/v1/jobs/${jobId}`,
              jobDataToSend
            );
          }

          // Mark as synced
          await offlineStorage.removeJobFromSyncQueue(item.id);
          
          const updatedJob = { ...response.data, syncStatus: 'synced' };
          dispatch({
            type: 'jobs/updateLocalJob',
            payload: updatedJob,
          });
          
          // Also update job details if exists
          if (jobId) {
            dispatch({
              type: 'jobs/updateJobDetail',
              payload: { jobId, data: updatedJob },
            });
          }
          
       
        } catch (error) {
          
          // Retry logic
          item.retries = (item.retries || 0) + 1;
          if (item.retries >= MAX_RETRIES) {
            item.status = 'failed';
            item.error = error.message;
           
          } else {
            console.log(`[syncManager] Retrying job ${item.action} (attempt ${item.retries}/${MAX_RETRIES})`);
          }
        }
      }
      
      // Save updated queue with retry counts and failures
      queue = await offlineStorage.getJobSyncQueue();
     
    } catch (error) {
      console.error('Error syncing jobs:', error);
    }
  },

  async syncNotes(dispatch) {
    try {
      const queue = await offlineStorage.getNoteSyncQueue();

      for (const item of queue) {
        if (item.status === 'synced') {
          await offlineStorage.removeNoteFromSyncQueue(item.id);
          continue;
        }

        try {
          const { action, data, jobId, noteId } = item;
          let response;

          if (action === 'create') {
            const noteDataToSend = { ...data };
            delete noteDataToSend.syncStatus;
            delete noteDataToSend.id;
            delete noteDataToSend._id;
            response = await apiService.post(
              `/api/v1/jobs/${jobId}/notes`,
              noteDataToSend
            );
          } else if (action === 'update') {
            const noteDataToSend = { ...data };
            delete noteDataToSend.syncStatus;
            response = await apiService.put(
              `/api/v1/jobs/${jobId}/notes/${noteId}`,
              noteDataToSend
            );
          }

          // Mark as synced
          await offlineStorage.removeNoteFromSyncQueue(item.id);
          
          const syncedNote = {
            ...response.data,
            syncStatus: 'synced',
          };
          
          dispatch({
            type: 'notes/updateLocalNote',
            payload: { 
              jobId,
              note: syncedNote,
            },
          });
          
          console.log(` Note ${action} synced successfully`);
        } catch (error) {
          console.error('Note sync error:', error);
          item.retries = (item.retries || 0) + 1;
          if (item.retries >= MAX_RETRIES) {
            item.status = 'failed';
            item.error = error.message;
            console.error(`Note ${item.action} failed after ${MAX_RETRIES} retries:`, error.message);
          } else {
            console.log(`Retrying note ${item.action} (attempt ${item.retries}/${MAX_RETRIES})`);
          }
        }
      }
      
      console.log('Note sync completed');
    } catch (error) {
      console.error('Error syncing notes:', error);
    }
  },

  async syncVideos(dispatch) {
    try {
      const queue = await offlineStorage.getVideoSyncQueue();

      for (const item of queue) {
        if (item.status === 'synced') {
          await offlineStorage.removeVideoFromSyncQueue(item.id);
          continue;
        }

        try {
          const { jobId, videoData } = item;
          const formData = new FormData();
          formData.append('video', {
            uri: videoData.uri,
            type: videoData.type || 'video/mp4',
            name: videoData.name || 'site-video.mp4',
          });

          const response = await apiService.postFormData(
            `/api/v1/jobs/${jobId}/site-video`,
            formData
          );

          // Mark as synced
          await offlineStorage.removeVideoFromSyncQueue(item.id);
        } catch (error) {
          console.error('Video sync error:', error);
          item.retries = (item.retries || 0) + 1;
          if (item.retries >= MAX_RETRIES) {
            item.status = 'failed';
            item.error = error.message;
          }
        }
      }
    } catch (error) {
      console.error('Error syncing videos:', error);
    }
  },
};
