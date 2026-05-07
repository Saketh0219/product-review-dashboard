import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

export const fetchAllCharts = createAsyncThunk(
  'charts/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const [perCategory, topReviewed, avgRating, discountDist] = await Promise.all([
        api.get('/api/products/charts/per-category'),
        api.get('/api/products/charts/top-reviewed'),
        api.get('/api/products/charts/avg-rating-by-category'),
        api.get('/api/products/charts/discount-distribution'),
      ]);

      return {
        perCategory: perCategory.data,
        topReviewed: topReviewed.data,
        avgRating: avgRating.data,
        discountDist: discountDist.data,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  perCategory: [],
  topReviewed: [],
  avgRating: [],
  discountDist: [],
  loading: false,
  error: null
};

const chartsSlice = createSlice({
  name: 'charts',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllCharts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllCharts.fulfilled, (state, action) => {
        state.loading = false;
        state.perCategory = action.payload.perCategory;
        state.topReviewed = action.payload.topReviewed;
        state.avgRating = action.payload.avgRating;
        state.discountDist = action.payload.discountDist;
      })
      .addCase(fetchAllCharts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export default chartsSlice.reducer;
