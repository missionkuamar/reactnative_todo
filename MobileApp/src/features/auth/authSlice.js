import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../../api/client';

// -------- Thunks --------
export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await client.post('/auth/register', userData);
      await AsyncStorage.setItem('userToken', data.token);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Registration failed'
      );
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await client.post('/auth/login', userData);
      await AsyncStorage.setItem('userToken', data.token);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Login failed');
    }
  }
);

export const loadUserFromStorage = createAsyncThunk(
  'auth/loadUser',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) return null;
      const { data } = await client.get('/auth/me');
      return { ...data.user, token };
    } catch (err) {
      await AsyncStorage.removeItem('userToken');
      return rejectWithValue('Session expired');
    }
  }
);

// -------- Slice --------
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    isLoading: false,
    isBootstrapping: true, // app start pe stored token check
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      AsyncStorage.removeItem('userToken');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(register.pending, (s) => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(register.fulfilled, (s, a) => {
        s.isLoading = false;
        s.user = a.payload;
        s.token = a.payload.token;
      })
      .addCase(register.rejected, (s, a) => {
        s.isLoading = false;
        s.error = a.payload;
      })
      // Login
      .addCase(login.pending, (s) => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(login.fulfilled, (s, a) => {
        s.isLoading = false;
        s.user = a.payload;
        s.token = a.payload.token;
      })
      .addCase(login.rejected, (s, a) => {
        s.isLoading = false;
        s.error = a.payload;
      })
      // Load user
      .addCase(loadUserFromStorage.pending, (s) => {
        s.isBootstrapping = true;
      })
      .addCase(loadUserFromStorage.fulfilled, (s, a) => {
        s.isBootstrapping = false;
        if (a.payload) {
          s.user = a.payload;
          s.token = a.payload.token;
        }
      })
      .addCase(loadUserFromStorage.rejected, (s) => {
        s.isBootstrapping = false;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;