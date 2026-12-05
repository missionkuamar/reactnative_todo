import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../../api/client';

export const login = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await client.post('/auth/login', data);
    await AsyncStorage.setItem('userToken', res.data.token);
    return res.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await client.post('/auth/register', data);
    await AsyncStorage.setItem('userToken', res.data.token);
    return res.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const loadUser = createAsyncThunk('auth/load', async (_, { rejectWithValue }) => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    if (!token) return null;
    const res = await client.get('/auth/me');
    return { ...res.data, token };
  } catch (err) { return rejectWithValue('Session expired'); }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, isLoading: false, isBootstrapping: true, error: null },
  reducers: {
    logout: (state) => {
      state.user = null;
      AsyncStorage.removeItem('userToken');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (s) => { s.isLoading = true; s.error = null; })
      .addCase(login.fulfilled, (s, a) => { s.isLoading = false; s.user = a.payload; })
      .addCase(login.rejected, (s, a) => { s.isLoading = false; s.error = a.payload; })
      .addCase(register.pending, (s) => { s.isLoading = true; s.error = null; })
      .addCase(register.fulfilled, (s, a) => { s.isLoading = false; s.user = a.payload; })
      .addCase(register.rejected, (s, a) => { s.isLoading = false; s.error = a.payload; })
      .addCase(loadUser.pending, (s) => { s.isBootstrapping = true; })
      .addCase(loadUser.fulfilled, (s, a) => {
        s.isBootstrapping = false;
        if (a.payload) s.user = a.payload;
      })
      .addCase(loadUser.rejected, (s) => { s.isBootstrapping = false; });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;