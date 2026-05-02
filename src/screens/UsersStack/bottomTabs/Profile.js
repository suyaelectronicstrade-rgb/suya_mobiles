import React, { useState } from 'react';
import { View, ScrollView, Animated, StyleSheet, Alert, ToastAndroid, InteractionManager } from 'react-native';
import { useDispatch } from 'react-redux';
import { Switch, Button, Text, List, Avatar, Divider } from 'react-native-paper';
import { logout } from '../../../redux/authSlice';
import { useThemeToggle } from '../../../hooks/useThemeToggle';
import theme from '../../../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveMargin, responsiveRadius } from '../../../helpers/responsiveStyles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { AUTH_TOKEN, USER_ROLE } from '../../../localStorage/keys';
import CView from '../../../components/common/CView';
import auth from '@react-native-firebase/auth';
import { getVersion } from 'react-native-device-info';
import { getCurrentUser } from '../../../../api/authApi';

const Profile = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { isDarkMode, toggleTheme } = useThemeToggle();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [user, setUser] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const appVersion = getVersion();

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: theme.animation.timing,
      useNativeDriver: true,
    }).start();
  }, []);

  React.useEffect(() => {
    let isMounted = true;

    const task = InteractionManager.runAfterInteractions(() => {
      const fetchProfile = async () => {
        if (!isMounted) return;

        const timeoutId = setTimeout(() => {
          if (isMounted) {
            console.warn('User profile loading timeout - forcing stop');
          }
        }, 10000);

        try {
          const { user: userData } = await getCurrentUser();
          if (!isMounted) return;
          setUser(userData);
        } catch (error) {
          console.error('Error fetching user profile:', error);
          if (isMounted) {
            setUser(null);
          }
        } finally {
          clearTimeout(timeoutId);
        }
      };

      fetchProfile();
    });

    return () => {
      isMounted = false;
      task.cancel();
    };
  }, []);

  const profileImage = user?.profileImage || require('../../../assets/images/images/logo.png');
  const displayName = user?.name || user?.fullName || user?.email || user?.phoneNumber || 'User';
  const displayEmail = user?.email || user?.phoneNumber || '';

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
      // await notificationService.cleanup();
      await auth().signOut();
      await AsyncStorage.multiRemove([AUTH_TOKEN, USER_ROLE]);
      dispatch(logout());
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
      ToastAndroid.show('Logged out successfully.', ToastAndroid.SHORT);
    } catch (error) {
      console.error('Error during logout:', error);
      setIsLoggingOut(false);
      ToastAndroid.show('Failed to logout. Please try again.', ToastAndroid.SHORT);
    }
  };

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
                  <View style={styles.userBadge}>
                    <Text style={styles.userBadgeText}>
                      User
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Settings Section */}
          <View style={styles.settingsCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Settings</Text>
            </View>

            <View style={styles.menuItems}>
              <List.Item
                title="Dark Mode"
                titleStyle={styles.menuItemTitle}
                left={props => <List.Icon {...props} icon="theme-light-dark" color={theme.colors.primary} />}
                right={() => (
                  <Switch
                    value={isDarkMode}
                    onValueChange={commingSoon}
                    thumbColor={isDarkMode ? theme.colors.primary : '#f4f3f4'}
                    trackColor={{ false: '#767577', true: theme.colors.primaryContainer }}
                  />
                )}
                style={styles.menuItem}
              />

              <Divider style={styles.menuDivider} />

              <List.Item
                title="Language"
                titleStyle={styles.menuItemTitle}
                left={props => <List.Icon {...props} icon="translate" color={theme.colors.primary} />}
                right={props => <List.Icon {...props} icon="chevron-right" color={theme.colors.onSurfaceVariant} />}
                onPress={commingSoon}
                style={styles.menuItem}
              />
            </View>
          </View>

          {/* Help & Support Section */}
          <View style={styles.supportCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Help & Support</Text>
            </View>

            <View style={styles.menuItems}>
              <List.Item
                title="FAQs"
                description="Get quick answers"
                titleStyle={styles.menuItemTitle}
                descriptionStyle={styles.menuItemDescription}
                left={props => <List.Icon {...props} icon="frequently-asked-questions" color={theme.colors.primary} />}
                right={props => <List.Icon {...props} icon="chevron-right" color={theme.colors.onSurfaceVariant} />}
                onPress={() => navigation.navigate('FAQScreen')}
                style={styles.menuItem}
              />

              <Divider style={styles.menuDivider} />

              <List.Item
                title="Contact Support"
                description="We're here to help"
                titleStyle={styles.menuItemTitle}
                descriptionStyle={styles.menuItemDescription}
                left={props => <List.Icon {...props} icon="message" color={theme.colors.primary} />}
                right={props => <List.Icon {...props} icon="chevron-right" color={theme.colors.onSurfaceVariant} />}
                onPress={() => navigation.navigate('Help')}
                style={styles.menuItem}
              />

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
    padding: responsivePadding(24),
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

  userBadge: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(6),
    borderRadius: 12,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#86efac',
  },

  userBadgeText: {
    fontSize: responsiveWidth(13),
    color: '#15803d',
    fontWeight: '600',
    textTransform: 'uppercase',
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
    padding: responsivePadding(20),
    alignItems: 'center',
  },

  statNumber: {
    fontSize: responsiveWidth(24),
    fontWeight: '800',
    color: theme.colors.primary,
    marginBottom: responsiveMargin(6),
    letterSpacing: -1,
  },

  statLabel: {
    fontSize: responsiveWidth(12),
    color: '#64748b',
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.5,
  },

  // Notification specific styles
  notificationIconContainer: {
    position: 'relative',
    marginBottom: responsiveMargin(4),
  },

  notificationBadge: {
    position: 'absolute',
    top: -6,
    right: -10,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },

  notificationBadgeText: {
    color: '#ffffff',
    fontSize: responsiveWidth(11),
    fontWeight: '700',
    lineHeight: 14,
  },

  // Card Sections - Settings
  settingsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: responsiveMargin(20),
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },

  // Card Sections - Support
  supportCard: {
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
  },

  menuItemTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '500',
    color: '#334155',
    letterSpacing: -0.2,
  },

  menuItemDescription: {
    fontSize: responsiveWidth(13),
    color: '#64748b',
    fontWeight: '400',
    marginTop: responsiveMargin(2),
    letterSpacing: 0,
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

  // Enhanced Switch Styling
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsivePadding(4),
  },

  customSwitch: {
    transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }],
  },

  // Interactive States
  menuItemPressed: {
    backgroundColor: '#f8fafc',
    transform: [{ scale: 0.98 }],
  },

  menuItemHovered: {
    backgroundColor: '#f1f5f9',
  },

  // Version Info Styling
  versionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  versionBadge: {
    backgroundColor: '#f0f9ff',
    borderColor: '#bae6fd',
    borderWidth: 1,
    paddingHorizontal: responsivePadding(12),
    paddingVertical: responsivePadding(4),
    borderRadius: 12,
  },

  versionText: {
    fontSize: responsiveWidth(12),
    color: '#0369a1',
    fontWeight: '600',
  },

  // Help Section Enhancements
  helpIconContainer: {
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    padding: responsivePadding(2),
  },

  supportIconContainer: {
    backgroundColor: '#ecfdf5',
    borderRadius: 8,
    padding: responsivePadding(2),
  },

  infoIconContainer: {
    backgroundColor: '#eff6ff',
    borderRadius: 8,
    padding: responsivePadding(2),
  },

  // Theme Toggle Enhancements
  themeToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: responsivePadding(8),
  },

  themeIcon: {
    marginRight: responsiveMargin(12),
  },

  // Stats Card Variations
  statCardPrimary: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    backgroundColor: '#fefefe',
  },

  statCardAccent: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.accent,
    backgroundColor: '#fefefe',
  },

  // Additional enhancement styles
  profileSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
  },

  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },

  // Error and Success States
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

  // Loading States
  skeletonItem: {
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    marginBottom: responsiveMargin(12),
  },

  // Accessibility Enhancements
  focusedItem: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
    backgroundColor: '#eff6ff',
  },

  // Coming Soon Indicator
  comingSoonBadge: {
    backgroundColor: '#fef3c7',
    borderColor: '#fbbf24',
    borderWidth: 1,
    paddingHorizontal: responsivePadding(8),
    paddingVertical: responsivePadding(2),
    borderRadius: 8,
    marginLeft: responsiveMargin(8),
  },

  comingSoonText: {
    fontSize: responsiveWidth(10),
    color: '#92400e',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});

export default Profile;