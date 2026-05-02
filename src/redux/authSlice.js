import { createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AUTH_TOKEN, USER_ROLE } from '../localStorage/keys';

const initialState = {
  isLoggedIn: false,
  token: null,
  role: null,
  storeId: null, // Add storeId to track user's assigned store
  isInitialized: false, // Add this to track initialization
  isOnline: true,
  orderDetails: {
    items: [],
    subtotal: 0,
    shipping: 0,
    discount: 0,
    total: 0,
    couponCode: '',
    address: null,
    paymentMethod: null
  },
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    initializeAuth(state, action) {
      state.isInitialized = true;
      if (action.payload && action.payload.token && action.payload.role) {
        state.isLoggedIn = true;
        state.token = action.payload.token;
        state.role = action.payload.role;
        state.storeId = action.payload.storeId || null;
      } else {
        state.isLoggedIn = false;
        state.token = null;
        state.role = null;
        state.storeId = null;
      }
    },
    login(state, action) {
      state.isLoggedIn = true;
      state.token = action.payload.token;
      state.role = action.payload.role; // Set role
      state.storeId = action.payload.storeId || null; // Set storeId
      state.isInitialized = true; // Mark as initialized when login occurs
    },
    logout(state) {
      state.isLoggedIn = false;
      state.token = null;
      state.role = null;
      state.storeId = null;
      state.isInitialized = true; // Keep initialized true but clear auth data
      AsyncStorage.multiRemove([AUTH_TOKEN, USER_ROLE]); // Clear all auth data
    },
    updateStoreId(state, action) {
      state.storeId = action.payload;
    },
    setNetworkState(state, action) {
      state.isOnline = action.payload;
    },
    setOrderDetails(state, action) {
      // Create a new object with only serializable values
      const sanitizedPayload = JSON.parse(JSON.stringify(action.payload));
      
      state.orderDetails = {
        ...state.orderDetails,
        ...sanitizedPayload
      };
    },
  },
});

export const { login, logout, initializeAuth, updateStoreId, setNetworkState, setOrderDetails } = authSlice.actions;
export default authSlice.reducer;
