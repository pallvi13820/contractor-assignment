import AsyncStorage from '@react-native-async-storage/async-storage';

const JOBS_KEY = '@job_app_jobs';
const JOB_DETAILS_KEY = '@job_app_job_details_';
const JOB_SYNC_QUEUE_KEY = '@job_app_jobs_sync_queue';
const NOTES_SYNC_QUEUE_KEY = '@job_app_notes_sync_queue';
const VIDEO_SYNC_QUEUE_KEY = '@job_app_video_sync_queue';
const GENERAL_SYNC_QUEUE_KEY = '@job_app_sync_queue';

export const offlineStorage = {
  // Jobs local storage
  async saveJobs(jobs) {
    try {
      await AsyncStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
    } catch (error) {
      console.error('Error saving jobs:', error);
    }
  },

  async getJobs() {
    try {
      const jobs = await AsyncStorage.getItem(JOBS_KEY);
      return jobs ? JSON.parse(jobs) : [];
    } catch (error) {
      console.error('Error retrieving jobs:', error);
      return [];
    }
  },

  async addJobLocally(job) {
    try {
      const jobs = await this.getJobs();
      // If job has no id, generate a temporary one
      if (!job.id) {
        job.id = `local_${Date.now()}`;
      }
      job.syncStatus = 'pending';
      jobs.push(job);
      await this.saveJobs(jobs);
      return job;
    } catch (error) {
      console.error('Error adding job locally:', error);
    }
  },

  async updateJobLocally(jobId, jobData) {
    try {
      const jobs = await this.getJobs();
      const index = jobs.findIndex(j => j.id === jobId);
      if (index !== -1) {
        jobs[index] = {
          ...jobs[index],
          ...jobData,
          syncStatus: 'pending',
        };
        await this.saveJobs(jobs);
        return jobs[index];
      }
    } catch (error) {
      console.error('Error updating job locally:', error);
    }
  },

  // Job details
  async saveJobDetail(jobId, jobDetail) {
    try {
      await AsyncStorage.setItem(
        JOB_DETAILS_KEY + jobId,
        JSON.stringify(jobDetail)
      );
    } catch (error) {
      console.error('Error saving job detail:', error);
    }
  },

  async getJobDetail(jobId) {
    try {
      const jobDetail = await AsyncStorage.getItem(JOB_DETAILS_KEY + jobId);
      return jobDetail ? JSON.parse(jobDetail) : null;
    } catch (error) {
      console.error('Error retrieving job detail:', error);
      return null;
    }
  },

  // Sync queues
  async addJobToSyncQueue(item) {
    try {
      const queue = await this.getJobSyncQueue();
      queue.push({
        ...item,
        id: item.id || `job_sync_${Date.now()}`,
      });
      await AsyncStorage.setItem(JOB_SYNC_QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('Error adding job to sync queue:', error);
    }
  },

  async getJobSyncQueue() {
    try {
      const queue = await AsyncStorage.getItem(JOB_SYNC_QUEUE_KEY);
      return queue ? JSON.parse(queue) : [];
    } catch (error) {
      console.error('Error retrieving job sync queue:', error);
      return [];
    }
  },

  async removeJobFromSyncQueue(id) {
    try {
      const queue = await this.getJobSyncQueue();
      const filtered = queue.filter(item => item.id !== id);
      await AsyncStorage.setItem(JOB_SYNC_QUEUE_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error removing job from sync queue:', error);
    }
  },

  async addNoteToSyncQueue(item) {
    try {
      const queue = await this.getNoteSyncQueue();
      queue.push({
        ...item,
        id: item.id || `note_sync_${Date.now()}`,
      });
      await AsyncStorage.setItem(NOTES_SYNC_QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('Error adding note to sync queue:', error);
    }
  },

  async getNoteSyncQueue() {
    try {
      const queue = await AsyncStorage.getItem(NOTES_SYNC_QUEUE_KEY);
      return queue ? JSON.parse(queue) : [];
    } catch (error) {
      console.error('Error retrieving note sync queue:', error);
      return [];
    }
  },

  async removeNoteFromSyncQueue(id) {
    try {
      const queue = await this.getNoteSyncQueue();
      const filtered = queue.filter(item => item.id !== id);
      await AsyncStorage.setItem(NOTES_SYNC_QUEUE_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error removing note from sync queue:', error);
    }
  },

  async addVideoToSyncQueue(item) {
    try {
      const queue = await this.getVideoSyncQueue();
      queue.push({
        ...item,
        id: item.id || `video_sync_${Date.now()}`,
      });
      await AsyncStorage.setItem(VIDEO_SYNC_QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('Error adding video to sync queue:', error);
    }
  },

  async getVideoSyncQueue() {
    try {
      const queue = await AsyncStorage.getItem(VIDEO_SYNC_QUEUE_KEY);
      return queue ? JSON.parse(queue) : [];
    } catch (error) {
      console.error('Error retrieving video sync queue:', error);
      return [];
    }
  },

  async removeVideoFromSyncQueue(id) {
    try {
      const queue = await this.getVideoSyncQueue();
      const filtered = queue.filter(item => item.id !== id);
      await AsyncStorage.setItem(VIDEO_SYNC_QUEUE_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error removing video from sync queue:', error);
    }
  },

  // General sync queue
  async getGeneralSyncQueue() {
    try {
      const queue = await AsyncStorage.getItem(GENERAL_SYNC_QUEUE_KEY);
      return queue ? JSON.parse(queue) : [];
    } catch (error) {
      console.error('Error retrieving sync queue:', error);
      return [];
    }
  },

  async saveGeneralSyncQueue(queue) {
    try {
      await AsyncStorage.setItem(GENERAL_SYNC_QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('Error saving sync queue:', error);
    }
  },

  async addToGeneralSyncQueue(item) {
    try {
      const queue = await this.getGeneralSyncQueue();
      queue.push({
        ...item,
        id: item.id || `sync_${Date.now()}`,
        timestamp: Date.now(),
      });
      await this.saveGeneralSyncQueue(queue);
    } catch (error) {
      console.error('Error adding to sync queue:', error);
    }
  },

  async removeFromGeneralSyncQueue(id) {
    try {
      const queue = await this.getGeneralSyncQueue();
      const filtered = queue.filter(item => item.id !== id);
      await this.saveGeneralSyncQueue(filtered);
    } catch (error) {
      console.error('Error removing from sync queue:', error);
    }
  },
};
