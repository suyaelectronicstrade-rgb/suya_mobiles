import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { Provider, useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NavStack from './src/screens/navStack/navStack';
import store from './src/redux/store';
import { initializeAuth } from './src/redux/authSlice';
import theme from './src/helpers/theme';
import { setLanguage } from './src/helpers/language';
import { LogBox } from 'react-native';
import { AUTH_TOKEN, USER_ROLE } from './src/localStorage/keys';
import notificationService from './src/services/NotificationService';
import { PERMISSIONS, request, requestNotifications, RESULTS } from 'react-native-permissions';
import { Platform } from 'react-native';
import { useStoreIdSync } from './src/hooks/useStoreIdSync';
import { useBadgeSync } from './src/hooks/useBadgeSync';

LogBox.ignoreAllLogs(); // Disable all warnings

const AppInitializer = () => {
  const dispatch = useDispatch();

  // Sync badges globally
  useBadgeSync();


  useEffect(() => {
    const loadAuthState = async () => {
      try {
        const [token, role] = await AsyncStorage.multiGet([AUTH_TOKEN, USER_ROLE]);
        if (token[1] && role[1]) {
          dispatch(initializeAuth({ token: token[1], role: role[1] })); // Use initializeAuth for initial loading
          // Initialize notification service after user is authenticated
          try {
            // Check and request notification permission on every app open
            let notifGranted = true;
            if (Platform.OS === 'ios') {
              const { status } = await requestNotifications(['alert', 'sound', 'badge']);
              notifGranted = status === RESULTS.GRANTED;
            } else if (
              Platform.OS === 'android' &&
              Platform.Version >= 33
            ) {
              const result = await request('android.permission.POST_NOTIFICATIONS');
              notifGranted = result === RESULTS.GRANTED;
            }
            if (notifGranted) {
              await notificationService.initialize();
              // console.log('Notification service initialized successfully');
            } else {
              // console.log('Notification permission not granted');
            }
          } catch (error) {
            console.error('Error initializing notification service:', error);
          }
        } else {
          // No token found, initialize as not logged in
          dispatch(initializeAuth(null));
          console.log("No token or role found in AsyncStorage."); // Debug log
        }
      } catch (error) {
        console.log('Error loading auth state:', error); // Debug error
        // Initialize as not logged in on error
        dispatch(initializeAuth(null));
      }
    };

    const initializeLanguage = async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem('language') || 'en';
        setLanguage(savedLanguage);
      } catch (error) {
        console.log('Error initializing language:', error); // Debug error
      }
    };

    loadAuthState();
    initializeLanguage();
  }, [dispatch]);

  // Sync store ID after login
  useStoreIdSync();

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <NavigationContainer>
          <NavStack />
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <AppInitializer />
      </Provider>
    </GestureHandlerRootView>
  );
}
