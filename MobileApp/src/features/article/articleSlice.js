import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import client from '../../api/client';

export const fetchArticles = createAsyncThunk(
  'articles/fetch',
  async ({ page = 1, search = '', category = 'All' }, { rejectWithValue }) => {
    try {
      const res = await client.get(`/articles?page=${page}&limit=10&search=${search}&category=${category}`);
      return res.data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
  }
);

export const toggleLike = createAsyncThunk('articles/like', async (id, { rejectWithValue }) => {
  try {
    const res = await client.put(`/articles/${id}/like`);
    return { id, likes: res.data.likes };
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const articleSlice = createSlice({
  name: 'articles',
  initialState: { items: [], page: 1, totalPages: 1, isLoading: false, searchQuery: '', category: 'All' },
  reducers: {
    setSearchQuery: (s, a) => { s.searchQuery = a.payload; },
    setCategory: (s, a) => { s.category = a.payload; },
    resetArticles: (s) => { s.items = []; s.page = 1; s.totalPages = 1; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchArticles.pending, (s) => { s.isLoading = true; })
      .addCase(fetchArticles.fulfilled, (s, a) => {
        s.isLoading = false;
        if (a.payload.pagination.page === 1) s.items = a.payload.data;
        else s.items = [...s.items, ...a.payload.data];
        s.page = a.payload.pagination.page;
        s.totalPages = a.payload.pagination.pages;
      })
      .addCase(fetchArticles.rejected, (s) => { s.isLoading = false; })
      .addCase(toggleLike.fulfilled, (s, a) => {
        const article = s.items.find(i => i._id === a.payload.id);
        if (article) article.likes = a.payload.likes; // Optimistic update
      });
  },
});

export const { setSearchQuery, setCategory, resetArticles } = articleSlice.actions;
export default articleSlice.reducer;