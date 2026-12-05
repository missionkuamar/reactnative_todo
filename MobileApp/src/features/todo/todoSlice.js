import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import client from '../../api/client';

export const fetchTodos = createAsyncThunk(
  'todos/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await client.get('/todos');
      return data.todos;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Fetch failed');
    }
  }
);

export const addTodo = createAsyncThunk(
  'todos/add',
  async (todoData, { rejectWithValue }) => {
    try {
      const { data } = await client.post('/todos', todoData);
      return data.todo;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Add failed');
    }
  }
);

export const updateTodo = createAsyncThunk(
  'todos/update',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const { data } = await client.put(`/todos/${id}`, updates);
      return data.todo;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Update failed');
    }
  }
);

export const deleteTodo = createAsyncThunk(
  'todos/delete',
  async (id, { rejectWithValue }) => {
    try {
      await client.delete(`/todos/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Delete failed');
    }
  }
);

const todoSlice = createSlice({
  name: 'todos',
  initialState: {
    items: [],
    isLoading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (s) => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(fetchTodos.fulfilled, (s, a) => {
        s.isLoading = false;
        s.items = a.payload;
      })
      .addCase(fetchTodos.rejected, (s, a) => {
        s.isLoading = false;
        s.error = a.payload;
      })
      .addCase(addTodo.fulfilled, (s, a) => {
        s.items.unshift(a.payload);
      })
      .addCase(updateTodo.fulfilled, (s, a) => {
        const idx = s.items.findIndex((t) => t._id === a.payload._id);
        if (idx !== -1) s.items[idx] = a.payload;
      })
      .addCase(deleteTodo.fulfilled, (s, a) => {
        s.items = s.items.filter((t) => t._id !== a.payload);
      });
  },
});

export default todoSlice.reducer;