import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiService } from '../services/apiService';
import { secureStorage } from '../services/secureStorage';

// Async thunks
export const signup = createAsyncThunk(
  'auth/signup',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const response = await apiService.post('/api/v1/auth/register', {
        name,
        email,
        password,
      });
      
      const token = response.data.token;
      
      await secureStorage.setToken(token);
      
      return { token, user: response.data.user };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      
      const response = await apiService.post('/api/v1/auth/login', {
        email,
        password,
      });
      
      
      const token = response.data.data.token;
      
      await secureStorage.setToken(token);
     
      
      return { token, user: response.data.data };
    } catch (error) {
     
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getMyProfile = createAsyncThunk(
  'auth/getMyProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get('/api/v1/auth/myProfile');
     
      return response.data.data;
    } catch (error) {
      if (error.response?.status === 401) {
        await secureStorage.clearToken();
      }
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await apiService.post('/api/v1/auth/logout');
      await secureStorage.clearToken();
      return null;
    } catch (error) {
      await secureStorage.clearToken();
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  extraReducers: (builder) => {
    // Signup
    builder.addCase(signup.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(signup.fulfilled, (state, action) => {
      state.loading = false;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
    });
    builder.addCase(signup.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
    });

    // Login
    builder.addCase(login.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(login.fulfilled, (state, action) => {
      state.loading = false;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
    });
    builder.addCase(login.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
    });

    // Get Profile
    builder.addCase(getMyProfile.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(getMyProfile.fulfilled, (state, action) => {
     
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
    });
    builder.addCase(getMyProfile.rejected, (state, action) => {
      
      state.loading = false;
      state.isAuthenticated = false;
      state.token = null;
    });

    // Logout
    builder.addCase(logout.fulfilled, (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
    });
  },
});

export default authSlice.reducer;
