import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import badgeReducer from './badgeSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    badges: badgeReducer,
  },
});

export default store;

