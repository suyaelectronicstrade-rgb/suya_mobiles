import { StyleSheet, View, Alert, ScrollView, Animated, ToastAndroid, InteractionManager } from 'react-native'
import React, { useCallback, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../../redux/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { Button, Text, List, Avatar, Divider } from 'react-native-paper';
import theme from '../../../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveMargin, responsiveRadius } from '../../../helpers/responsiveStyles';
import { AUTH_TOKEN, USER_ROLE } from '../../../localStorage/keys';
import CView from '../../../components/common/CView';
import auth from '@react-native-firebase/auth';
import notificationService from '../../../services/NotificationService';
import { getCurrentUser } from '../../../../api/authApi';
import { updateStoreId } from '../../../redux/authSlice';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { getVersion } from 'react-native-device-info';

const CACHE_KEY = 'admin_profile_cache';

const AdminProfile = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { role, storeId } = useSelector(state => state.auth);
  const isSubadmin = role === 'subadmin';
  const appVersion = getVersion();

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: theme.animation.timing,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const loadCachedProfile = async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        setAdmin(JSON.parse(cached));
        setLoading(false);
      }
    } catch (e) {
      console.error('Error loading profile cache:', e);
    }
  };

  const saveProfileCache = async (data) => {
    try {
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving profile cache:', e);
    }
  };

  const fetchAdminProfileData = useCallback(async () => {
    try {
      const { user: adminUser } = await getCurrentUser();
      if (adminUser) {
        setAdmin(adminUser);
        await saveProfileCache(adminUser);

        if (isSubadmin && !storeId && adminUser?.storeId) {
          dispatch(updateStoreId(adminUser.storeId));
        }
      }
    } catch (error) {
      console.error('Error fetching admin profile:', error);
    } finally {
      setLoading(false);
    }
  }, [isSubadmin, storeId, dispatch]);

  React.useEffect(() => {
    let active = true;

    const initialize = async () => {
      // 1. Load from cache immediately
      await loadCachedProfile();

      // 2. Refresh in background
      InteractionManager.runAfterInteractions(() => {
        if (active) {
          fetchAdminProfileData();
        }
      });
    };

    initialize();
    return () => { active = false; };
  }, [fetchAdminProfileData]);



  const profileImage = admin?.profileImage || require('../../../assets/images/images/logo.png');
  const displayName = admin?.name || admin?.fullName || admin?.email || admin?.phoneNumber || 'Admin';
  const displayEmail = admin?.email || admin?.phoneNumber || '';

  const handleLogout = () => {
    Alert.alert(
      'Logout Confirmation',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'OK', onPress: () => confirmLogout() },
      ],
      { cancelable: false }
    );
  };

  const confirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      // First, dispatch logout to clear Redux state
      dispatch(logout());

      // Clean up notifications and subscriptions
      try {
        await notificationService.cleanup();
      } catch (error) {
        console.warn('Notification cleanup error:', error);
      }

      // Clear local storage
      try {
        await AsyncStorage.multiRemove([AUTH_TOKEN, USER_ROLE]);
      } catch (error) {
        console.warn('AsyncStorage cleanup error:', error);
      }

      // Sign out from Firebase
      try {
        await auth().signOut();
      } catch (error) {
        console.warn('Firebase signout error:', error);
      }

      // Reset navigation
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });

      ToastAndroid.show('Logged out successfully.', ToastAndroid.SHORT);
    } catch (error) {
      console.error('Error during logout:', error);
      setIsLoggingOut(false);

      // Force logout anyway in case of persistent errors
      dispatch(logout());
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });

      ToastAndroid.show('Logged out with some cleanup errors.', ToastAndroid.SHORT);
    }
  };

  const testNotification = () => {
    navigation.navigate('TestNotification');
  }

  const commingSoon = () => {
    ToastAndroid.show('Coming Soon...', ToastAndroid.SHORT);
  }

  return (
    <CView style={styles.mainContainer}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContentContainer}
      >
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
          {/* Header Profile Section */}
          <View style={styles.headerSurface}>
            <View style={styles.profileHeader}>
              <View style={styles.avatarSection}>
                <Avatar.Image
                  size={80}
                  source={typeof profileImage === 'string' ? { uri: profileImage } : profileImage}
                  style={styles.avatar}
                />
                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>{displayName}</Text>
                  <View style={styles.adminBadge}>
                    <Text style={styles.adminBadgeText}>
                      {isSubadmin ? 'Sub Administrator' : 'Administrator'}
                    </Text>
                  </View>
                  {storeId && (
                    <View style={styles.storeIdBadge}>
                      <Icon name="store" size={16} color={theme.colors.primary} />
                      <Text style={styles.storeIdText}>{storeId}</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </View>

          {/* Admin Controls Section */}
          <View style={styles.controlsCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Admin Controls</Text>
            </View>

            <View style={styles.menuItems}>

              <List.Item
                title="Admin/Subadmin Rules"
                titleStyle={styles.menuItemTitle}
                left={props => <List.Icon {...props} icon="shield-account" color={theme.colors.primary} />}
                right={props => <List.Icon {...props} icon="chevron-right" color={theme.colors.onSurfaceVariant} />}
                onPress={() => navigation.navigate('AdminRules')}
                style={styles.menuItem}
              />

              <Divider style={styles.menuDivider} />

              <List.Item
                title="Service Management"
                titleStyle={styles.menuItemTitle}
                left={props => <List.Icon {...props} icon="tools" color={theme.colors.primary} />}
                right={props => <List.Icon {...props} icon="chevron-right" color={theme.colors.onSurfaceVariant} />}
                onPress={commingSoon}
                style={styles.menuItem}
              />

              <Divider style={styles.menuDivider} />

              <List.Item
                title="Reports & Analytics"
                titleStyle={styles.menuItemTitle}
                left={props => <List.Icon {...props} icon="chart-bar" color={theme.colors.primary} />}
                right={props => <List.Icon {...props} icon="chevron-right" color={theme.colors.onSurfaceVariant} />}
                onPress={commingSoon}
                style={styles.menuItem}
              />

              <Divider style={styles.menuDivider} />

              {!isSubadmin && (
                <List.Item
                  title="Test Notification"
                  titleStyle={styles.menuItemTitle}
                  left={props => <List.Icon {...props} icon="bell-outline" color={theme.colors.primary} />}
                  right={props => <List.Icon {...props} icon="chevron-right" color={theme.colors.onSurfaceVariant} />}
                  onPress={testNotification}
                  style={styles.menuItem}
                />
              )}

              <Divider style={styles.menuDivider} />

              <List.Item
                title="App Version"
                description={`Version ${appVersion}`}
                titleStyle={styles.menuItemTitle}
                descriptionStyle={styles.menuItemDescription}
                left={props => <List.Icon {...props} icon="information" color={theme.colors.primary} />}
                style={styles.menuItem}
              />
            </View>
          </View>

          {/* Logout Button */}
          <View style={styles.logoutSection}>
            <Button
              mode="contained"
              onPress={handleLogout}
              style={styles.logoutButton}
              contentStyle={styles.logoutContent}
              icon="logout"
              buttonColor={theme.colors.error}
              textColor="#FFFFFF"
            >
              Logout
            </Button>
          </View>

        </Animated.View>
      </ScrollView>

      {isLoggingOut && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 999
        }}>
          <View style={{
            backgroundColor: '#FFFFFF',
            padding: responsivePadding(24),
            borderRadius: responsiveRadius(16),
            borderWidth: 1,
            borderColor: '#F0F0F0',
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 10,
            elevation: 5
          }}>
            <Animated.Image
              source={require('../../../assets/images/images/logo.png')}
              style={{
                width: 60,
                height: 60,
                marginBottom: 16
              }}
              resizeMode="contain"
            />
            <Text style={{ fontWeight: '700', color: '#1A1A1A', fontSize: 16 }}>Logging out...</Text>
            <Text style={{ color: '#666', fontSize: 12, marginTop: 4 }}>Please wait a moment</Text>
          </View>
        </View>
      )}
    </CView>
  );
};

export default AdminProfile;

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#f8fafc', // Softer, more modern background
  },

  scrollView: {
    flex: 1,
  },

  scrollContentContainer: {
    paddingBottom: responsivePadding(24),
  },

  container: {
    paddingHorizontal: responsivePadding(16),
    paddingTop: responsivePadding(16),
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },

  loadingText: {
    fontSize: responsiveWidth(16),
    color: theme.colors.onSurfaceVariant,
    fontWeight: '500',
  },

  // Header Profile Section
  headerSurface: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: responsiveMargin(20),
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },

  profileHeader: {
    padding: responsivePadding(20),
  },

  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    backgroundColor: theme.colors.primary,
    marginRight: responsiveMargin(20),
  },

  profileInfo: {
    flex: 1,
  },

  profileName: {
    fontSize: responsiveWidth(22),
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: responsiveMargin(6),
    letterSpacing: -0.5,
  },

  profileEmail: {
    fontSize: responsiveWidth(14),
    color: '#64748b',
    marginBottom: responsiveMargin(12),
    fontWeight: '400',
  },

  adminBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(8),
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: responsiveMargin(12),
    borderWidth: 1,
    borderColor: '#93c5fd',
  },

  adminBadgeText: {
    fontSize: responsiveWidth(10),
    color: '#1d4ed8',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  storeIdBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(8),
    borderRadius: 20,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#86efac',
  },

  storeIdText: {
    fontSize: responsiveWidth(10),
    color: '#15803d',
    fontWeight: '600',
    marginLeft: responsiveMargin(6),
    letterSpacing: 0.5,
  },

  // Stats Section
  statsContainer: {
    flexDirection: 'row',
    gap: responsiveMargin(16),
    marginBottom: responsiveMargin(20),
  },

  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },

  statContent: {
    padding: responsivePadding(24),
    alignItems: 'center',
  },

  statNumber: {
    fontSize: responsiveWidth(28),
    fontWeight: '800',
    color: theme.colors.primary,
    marginBottom: responsiveMargin(8),
    letterSpacing: -1,
  },

  statLabel: {
    fontSize: responsiveWidth(13),
    color: '#64748b',
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.5,
  },

  // Controls Section
  controlsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: responsiveMargin(20),
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },

  cardHeader: {
    paddingHorizontal: responsivePadding(24),
    paddingTop: responsivePadding(24),
    paddingBottom: responsivePadding(12),
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },

  cardTitle: {
    fontSize: responsiveWidth(18),
    fontWeight: '700',
    color: '#1e293b',
    letterSpacing: -0.5,
  },

  menuItems: {
    paddingBottom: responsivePadding(12),
  },

  menuItem: {
    paddingHorizontal: responsivePadding(24),
    paddingVertical: responsivePadding(16),
    minHeight: 64,
    backgroundColor: 'transparent',
    transition: 'all 0.2s ease',
  },

  menuItemTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '500',
    color: '#334155',
    letterSpacing: -0.2,
  },

  menuDivider: {
    marginHorizontal: responsiveMargin(24),
    backgroundColor: '#f1f5f9',
    height: 1,
  },

  // Logout Section
  logoutSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: responsivePadding(24),
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },

  logoutButton: {
    borderRadius: 12,
    elevation: 0,
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },

  logoutContent: {
    paddingVertical: responsivePadding(12),
    paddingHorizontal: responsivePadding(8),
  },

  // Additional styles for enhanced UI
  statCardAccent: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.accent,
  },

  statCardPrimary: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },

  // Hover/Press states (for better interaction feedback)
  menuItemPressed: {
    backgroundColor: '#f8fafc',
    transform: [{ scale: 0.98 }],
  },

  // Gradient backgrounds (if you want to add gradient support)
  gradientBackground: {
    borderRadius: 16,
    padding: 1,
  },

  // Error states
  errorContainer: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    borderRadius: 12,
    padding: responsivePadding(16),
    marginBottom: responsiveMargin(16),
  },

  errorText: {
    color: '#dc2626',
    fontSize: responsiveWidth(14),
    fontWeight: '500',
    textAlign: 'center',
  },

  // Success states
  successContainer: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    borderWidth: 1,
    borderRadius: 12,
    padding: responsivePadding(16),
    marginBottom: responsiveMargin(16),
  },

  successText: {
    color: '#15803d',
    fontSize: responsiveWidth(14),
    fontWeight: '500',
    textAlign: 'center',
  },

  // Loading states
  skeletonItem: {
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    marginBottom: responsiveMargin(12),
  },

  // Accessibility improvements
  focusedItem: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
    backgroundColor: '#eff6ff',
  },
});