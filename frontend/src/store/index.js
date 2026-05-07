import { configureStore } from '@reduxjs/toolkit';
import productsReducer from './productsSlice';
import chartsReducer from './chartsSlice';

export const store = configureStore({
  reducer: {
    products: productsReducer,
    charts: chartsReducer,
  },
});
