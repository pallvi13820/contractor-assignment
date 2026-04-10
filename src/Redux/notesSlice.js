import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiService } from '../services/apiService';
import { offlineStorage } from '../services/offlineStorage';

// Async thunks
export const addNote = createAsyncThunk(
  'notes/addNote',
  async ({ jobId, noteData }, { rejectWithValue }) => {
    try {
      const response = await apiService.post(
        `/api/v1/jobs/${jobId}/notes`,
        noteData
      );
      
      const noteWithSync = {
        ...response.data.data,
        syncStatus: 'synced',
      };
      
      await offlineStorage.addNoteToSyncQueue({
        action: 'create',
        jobId,
        data: noteWithSync,
        status: 'synced',
        timestamp: Date.now(),
      });
      
      return { jobId, note: noteWithSync };
    } catch (error) {
     
      
      // Create note with pending sync status for offline scenario
      const noteWithId = {
        ...noteData,
        _id: `local_${Date.now()}`,
        id: `local_${Date.now()}`,
        syncStatus: 'pending',
        createdAt: new Date().toISOString(),
      };
      
      await offlineStorage.addNoteToSyncQueue({
        action: 'create',
        jobId,
        data: noteWithId,
        status: 'pending',
        error: error.message,
        timestamp: Date.now(),
      });
      
      // Return the note so it shows in UI as pending
      return { jobId, note: noteWithId };
    }
  }
);

export const updateNote = createAsyncThunk(
  'notes/updateNote',
  async ({ jobId, noteId, noteData }, { rejectWithValue }) => {
    try {
      const response = await apiService.put(
        `/api/v1/jobs/${jobId}/notes/${noteId}`,
        noteData
      );
      await offlineStorage.addNoteToSyncQueue({
        action: 'update',
        jobId,
        noteId,
        data: response.data,
        status: 'synced',
        timestamp: Date.now(),
      });
      return { jobId, noteId, note: { ...response.data, syncStatus: 'synced' } };
    } catch (error) {
      // Return note with pending status for offline scenario
      const noteWithSync = {
        ...noteData,
        _id: noteId,
        id: noteId,
        syncStatus: 'pending',
      };
      
      await offlineStorage.addNoteToSyncQueue({
        action: 'update',
        jobId,
        noteId,
        data: noteWithSync,
        status: 'pending',
        error: error.message,
        timestamp: Date.now(),
      });
      
      // Return the updated note so it shows as pending in UI
      return { jobId, noteId, note: noteWithSync };
    }
  }
);

const initialState = {
  notes: {}, // { jobId: [notes] }
  loading: false,
  error: null,
  syncStatus: {}, // { noteId: 'pending'|'synced'|'failed' }
};

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    setJobNotes: (state, action) => {
      const { jobId, notes } = action.payload;
      state.notes[jobId] = notes;
    },
    addLocalNote: (state, action) => {
      const { jobId, note } = action.payload;
      if (!state.notes[jobId]) {
        state.notes[jobId] = [];
      }
      state.notes[jobId].push(note);
      state.syncStatus[note.id] = 'pending';
    },
    updateLocalNote: (state, action) => {
      const { jobId, note } = action.payload;
      if (state.notes[jobId]) {
        const index = state.notes[jobId].findIndex(n => n.id === note.id || n._id === note._id);
        if (index !== -1) {
          state.notes[jobId][index] = note;
          state.syncStatus[note.id || note._id] = note.syncStatus || 'synced';
        }
      }
    },
    updateNoteSyncStatus: (state, action) => {
      const { noteId, status } = action.payload;
      state.syncStatus[noteId] = status;
    },
  },
  extraReducers: (builder) => {
    // Add Note
    builder.addCase(addNote.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(addNote.fulfilled, (state, action) => {
      state.loading = false;
      const { jobId, note } = action.payload;
      if (!state.notes[jobId]) {
        state.notes[jobId] = [];
      }
      state.notes[jobId].push(note);
      state.syncStatus[note.id || note._id] = note.syncStatus || 'synced';
    });
    builder.addCase(addNote.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
      // Note: rejected notes are still added to state via fulfilled since we return the data
    });

    // Update Note
    builder.addCase(updateNote.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(updateNote.fulfilled, (state, action) => {
      state.loading = false;
      const { jobId, noteId, note } = action.payload;
      if (state.notes[jobId]) {
        const index = state.notes[jobId].findIndex(n => n.id === noteId || n._id === noteId);
        if (index !== -1) {
          state.notes[jobId][index] = note;
        }
      }
      state.syncStatus[noteId] = note.syncStatus || 'synced';
    });
    builder.addCase(updateNote.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
  },
});

export const {
  setJobNotes,
  addLocalNote,
  updateLocalNote,
  updateNoteSyncStatus,
} = notesSlice.actions;
export default notesSlice.reducer;
