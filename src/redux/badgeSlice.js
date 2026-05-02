import { createSlice } from '@reduxjs/toolkit';

const badgeSlice = createSlice({
  name: 'badges',
  initialState: {
    notificationCount: 0,
    cartCount: 0,
    orderCount: 0,
  },
  reducers: {
    setNotificationCount: (state, action) => {
      state.notificationCount = action.payload;
    },
    setCartCount: (state, action) => {
      state.cartCount = action.payload;
    },
    setOrderCount: (state, action) => {
      state.orderCount = action.payload;
    },
    incrementCartCount: (state) => {
      state.cartCount += 1;
    },
    decrementCartCount: (state) => {
      state.cartCount = Math.max(0, state.cartCount - 1);
    },
    resetBadges: (state) => {
      state.notificationCount = 0;
      state.cartCount = 0;
      state.orderCount = 0;
    },
  },
});

export const {
  setNotificationCount,
  setCartCount,
  setOrderCount,
  incrementCartCount,
  decrementCartCount,
  resetBadges,
} = badgeSlice.actions;

export default badgeSlice.reducer;
