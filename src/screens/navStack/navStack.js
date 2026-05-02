import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, StyleSheet, Animated, Easing, StatusBar } from 'react-native';
import { Button } from 'react-native-paper';
import remoteConfig from '@react-native-firebase/remote-config';
import DeviceInfo from 'react-native-device-info';
import AppStack from './AppStack';
import { initializeAuth } from '../../redux/authSlice';
import UpdateModal from '../../components/UpdateModal';
import MaintenanceModal from '../../components/MaintenanceModal';
import { checkNetworkConnectivity, subscribeToNetworkChanges } from '../../utils/NetworkUtils';
import { validateToken } from '../../../api/authApi';
import { AUTH_TOKEN, USER_ROLE } from '../../localStorage/keys';
import { responsiveHeight, responsiveWidth } from '../../helpers/responsiveStyles';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const NavStack = () => {
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [forceUpdate, setForceUpdate] = useState(false);
  const [storeUrl, setStoreUrl] = useState('');
  const dispatch = useDispatch();
  const [offlineAnim] = useState(new Animated.Value(0));

  const checkAppVersion = async () => {
    try {
      // Set default values with correct types
      await remoteConfig().setDefaults({
        latest_version: '1.0.0',
        force_update_required: false, // Boolean value for force update
        store_url: 'https://play.google.com/store/apps/details?id=com.mobifix',
        is_maintenance_mode: false,
        maintenance_message: 'We are currently performing maintenance. Please try again later.',
        maintenance_end_time: new Date(Date.now() + 3600000).toISOString(), // Default 1 hour from now
      });

      await remoteConfig().fetch(0);
      await remoteConfig().activate();

      // Get values from remote config
      const latestVersion = remoteConfig().getValue('latest_version').asString();
      const forceUpdateRemote = remoteConfig().getValue('force_update_required').asBoolean();
      const storeUrlRemote = remoteConfig().getValue('store_url').asString();
      const isMaintenanceMode = remoteConfig().getValue('is_maintenance_mode').asBoolean();

      setForceUpdate(forceUpdateRemote);
      setStoreUrl(storeUrlRemote);
      setShowMaintenanceModal(isMaintenanceMode);
      const currentVersion = DeviceInfo.getVersion();

      if (compareVersions(currentVersion, latestVersion) < 0) {
        setShowUpdateModal(true);
      }
    } catch (error) {
      console.log('Error checking app version:', error);
    }
  };


  // Compare app versions function
  const compareVersions = (v1, v2) => {
    const a = v1.split('.').map(Number);
    const b = v2.split('.').map(Number);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const diff = (a[i] || 0) - (b[i] || 0);
      if (diff !== 0) return diff;
    }
    return 0;
  };

  useEffect(() => {
    // Network connectivity listener
    const unsubscribe = subscribeToNetworkChanges(state => {
      setIsOnline(state.isConnected && state.isInternetReachable);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const isConnected = await checkNetworkConnectivity();
        if (!isConnected) {
          setIsOnline(false);
          setIsLoading(false);
          return;
        }

        const [token, role] = await AsyncStorage.multiGet([AUTH_TOKEN, USER_ROLE]);

        if (token[1] && role[1]) {
          // console.log("Validating token:", token[1], "role:", role[1]); // Debug log
          const validation = await validateToken(token[1], role[1]);
          // console.log("Validation result:", validation); // Debug log

          if (validation.isValid) {
            dispatch(initializeAuth({ token: token[1], role: role[1] }));
          } else {
            // console.log("Token validation failed:", validation.error); // Debug log
            await AsyncStorage.multiRemove([AUTH_TOKEN, USER_ROLE]);
            dispatch(initializeAuth({ token: null, role: null }));
          }
        } else {
          console.log("No stored token/role found"); // Debug log
          dispatch(initializeAuth({ token: null, role: null }));
        }
      } catch (error) {
        console.error('Error initializing app:', error);
        dispatch(initializeAuth({ token: null, role: null }));
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
    checkAppVersion();
  }, [dispatch]);

  const logoScale = new Animated.Value(0);

  useEffect(() => {
    Animated.sequence([
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 10,
        friction: 2,
        useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1.2,
        duration: 1000,
        useNativeDriver: true,
      })
    ]).start(() => {
      setTimeout(() => {
        if (isOnline) {
          setIsLoading(false);
        }
      }, 1000);
    });

  }, []);

  // Animate offline UI when offline
  useEffect(() => {
    if (!isOnline) {
      Animated.timing(offlineAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(offlineAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [isOnline]);

  // Enhanced offline UI with icon, message, and retry
  if (!isOnline) {
    return (
      <Animated.View style={[styles.container, { opacity: offlineAnim }]}>
        <MaterialCommunityIcons name="wifi-off" size={72} color="#D32F2F" style={{ marginBottom: 24 }} />
        <Text style={styles.offlineTitle}>You're Offline</Text>
        <Text style={styles.offlineText}>No Internet Connection</Text>
        <Button
          mode="contained"
          onPress={async () => {
            const isConnected = await checkNetworkConnectivity();
            if (isConnected) {
              setIsOnline(true);
              setIsLoading(true);
              // Optionally re-run initializeApp here if needed
            }
          }}
          style={styles.retryButton}
          labelStyle={{ fontWeight: 'bold', fontSize: 16 }}
        >
          Retry
        </Button>
      </Animated.View>
    );
  }

  // Handle loading state
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Animated.Image
          source={require('../../assets/images/images/logo.png')}
          style={[
            styles.logo,
            {
              transform: [{ scale: logoScale }],
            },
          ]}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle={'dark-content'} />
      <AppStack />
      <UpdateModal
        visible={showUpdateModal}
        onClose={() => {
          if (!forceUpdate) setShowUpdateModal(false);
        }}
        storeUrl={storeUrl}
        forceUpdate={forceUpdate}
      />
      <MaintenanceModal
        visible={showMaintenanceModal}
        message={remoteConfig().getValue('maintenance_message').asString()}
        endTime={remoteConfig().getValue('maintenance_end_time').asString()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  offlineText: {
    marginBottom: 16,
    fontSize: 16,
  },
  retryButton: {
    marginTop: 10,
  },
  logo: {
    width: responsiveWidth(200),
    height: responsiveHeight(200),
  },
  offlineTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: 8,
  },
});

export default NavStack;
