import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { Animated, StyleSheet, View, Text, TouchableOpacity, StatusBar, Linking, Platform } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { createDrawerNavigator, DrawerContentScrollView } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import theme from '../../../helpers/theme';
import { responsiveWidth, responsiveHeight, responsiveRadius, responsivePadding, responsiveMargin } from '../../../helpers/responsiveStyles';
import { responsiveText } from '../../../helpers/responsiveText';
import CView from '../../../components/common/CView';
import Services from '../screens/Services';
import Orders from '../screens/Orders';
import Help from '../screens/Help';
import LinearGradient from 'react-native-linear-gradient';
import auth from '@react-native-firebase/auth';
import HomeScreen from './HomeScreen';
import { getVersion } from 'react-native-device-info';
import { useNavigation } from '@react-navigation/native';

const Drawer = createDrawerNavigator();

const MenuItem = ({ route, options, isActive, animatedValue, onNavigate }) => {
  const label = options.title !== undefined ? options.title : route.name;

  const animatedStyle = {
    backgroundColor: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: ['transparent', 'rgba(5, 42, 81, 0.08)'],
    }),
    transform: [{
      translateX: animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 6],
      }),
    }],
  };

  return (
    <Animated.View style={[
      styles.menuItemContainer,
      animatedStyle,
      isActive && styles.activeMenuItemContainer
    ]}>
      <TouchableOpacity
        style={[styles.menuItem, isActive && styles.activeMenuItem]}
        onPress={() => onNavigate(route.name)}
        activeOpacity={0.7}
      >
        <View style={[styles.iconWrapper, isActive && styles.activeIconWrapper]}>
          {options.drawerIcon({
            color: isActive ? theme.colors.primary : theme.colors.text.secondary,
            size: responsiveWidth(22),
          })}
        </View>

        <Text style={[styles.menuLabel, isActive && styles.activeMenuLabel]}>
          {label}
        </Text>

        {isActive && (
          <View style={styles.activeIndicator}>
            <Icon name="check-circle" size={18} color={theme.colors.primary} />
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const CustomDrawerContent = (props) => {
  const user_phone = auth().currentUser?.phoneNumber || 'Customer';
  const appVersion = getVersion();
  const currentRouteName = props.state.routes[props.state.index]?.name;
  const navigation = useNavigation();

  // Optimized animation handling
  const animatedValues = useRef(
    props.state.routes.reduce((acc, route) => {
      acc[route.name] = new Animated.Value(route.name === currentRouteName ? 1 : 0);
      return acc;
    }, {})
  ).current;

  useEffect(() => {
    props.state.routes.forEach((route) => {
      Animated.timing(animatedValues[route.name], {
        toValue: route.name === currentRouteName ? 1 : 0,
        duration: 250,
        useNativeDriver: false, // Background color doesn't support native driver in RN
      }).start();
    });
  }, [currentRouteName]);

  const handleNavigation = useCallback((routeName) => {
    props.navigation.navigate(routeName);
  }, [props.navigation]);

  const handleRateApp = useCallback(() => {
    const url = Platform.OS === 'ios'
      ? 'https://apps.apple.com/app/idYOUR_APP_ID'
      : 'https://play.google.com/store/apps/details?id=com.mobifix';
    Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
  }, []);

  const headerColors = useMemo(() => [theme.colors.primary, '#0a4685', '#1e5ca1'], []);

  return (
    <CView edges={['left']} style={styles.container}>
      {/* Premium Header */}
      <LinearGradient
        colors={headerColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.headerOverlay}>
          <View style={styles.profileSection}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatarContainer}>
                <FastImage
                  source={require('../../../assets/images/images/logo.png')}
                  resizeMode="contain"
                  style={styles.profileImage}
                />
              </View>
              <View style={styles.onlineBadge} />
            </View>

            <View style={styles.userInfo}>
              <Text style={styles.welcomeText}>Welcome back,</Text>
              <Text style={styles.phoneText} numberOfLines={1}>{user_phone}</Text>
            </View>
          </View>

          {/* Abstract background shapes for premium look */}
          <View style={[styles.shape, styles.shape1]} />
          <View style={[styles.shape, styles.shape2]} />
        </View>
      </LinearGradient>

      <DrawerContentScrollView
        {...props}
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Main Menu</Text>
          {props.state.routes.map((route) => (
            <MenuItem
              key={route.key}
              route={route}
              options={props.descriptors[route.key].options}
              isActive={currentRouteName === route.name}
              animatedValue={animatedValues[route.name]}
              onNavigate={handleNavigation}
            />
          ))}
        </View>

        <View style={styles.divider} />

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Help')}
              style={styles.quickActionCard}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#EEF2FF' }]}>
                <Icon name="headset" size={20} color={theme.colors.primary} />
              </View>
              <Text style={styles.quickActionText}>Support</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleRateApp}
              style={styles.quickActionCard}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#FEF3C7' }]}>
                <Icon name="star" size={20} color="#D97706" />
              </View>
              <Text style={styles.quickActionText}>Rate Us</Text>
            </TouchableOpacity>
          </View>
        </View>
      </DrawerContentScrollView>

      <View style={styles.footer}>
        <View style={styles.footerContent}>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>v{appVersion}</Text>
          </View>
          <Text style={styles.copyrightText}>© {new Date().getFullYear()} Suya Mobiles</Text>
        </View>
      </View>
    </CView>
  );
};

export default function DashboardDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          width: responsiveWidth(280),
          backgroundColor: theme.colors.background,
        },
        drawerType: 'front',
        overlayColor: 'rgba(0,0,0,0.5)',
      }}
    >
      <Drawer.Screen
        name="DrawerStack"
        component={HomeScreen}
        options={{
          title: "Home",
          drawerIcon: ({ color, size }) => (
            <Icon name="home-variant-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Services"
        component={Services}
        options={{
          title: "Our Services",
          drawerIcon: ({ color, size }) => (
            <MaterialIcons name="home-repair-service" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Orders"
        component={Orders}
        options={{
          title: "My Orders",
          drawerIcon: ({ color, size }) => (
            <Icon name="package-variant-closed" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Help"
        component={Help}
        options={{
          title: "Help & Support",
          drawerIcon: ({ color, size }) => (
            <Icon name="help-circle-outline" size={size} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerGradient: {
    height: responsiveHeight(180),
  },
  headerOverlay: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? responsiveHeight(50) : responsiveHeight(40),
    paddingHorizontal: responsivePadding(24),
    position: 'relative',
    overflow: 'hidden',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarContainer: {
    width: responsiveWidth(64),
    height: responsiveWidth(64),
    borderRadius: responsiveRadius(32),
    backgroundColor: '#ffffff',
    padding: responsivePadding(8),
    ...theme.shadows.medium,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: theme.colors.success,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  userInfo: {
    marginLeft: responsiveMargin(16),
  },
  welcomeText: {
    fontSize: responsiveText(14),
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  phoneText: {
    fontSize: responsiveText(18),
    color: '#ffffff',
    fontWeight: '700',
    marginTop: responsiveMargin(2),
  },
  shape: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 100,
  },
  shape1: {
    width: 150,
    height: 150,
    top: -50,
    right: -50,
  },
  shape2: {
    width: 80,
    height: 80,
    bottom: -20,
    left: 40,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: responsivePadding(16),
  },
  sectionContainer: {
    paddingHorizontal: responsivePadding(12),
  },
  sectionTitle: {
    fontSize: responsiveText(12),
    fontWeight: '700',
    color: theme.colors.text.light,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: responsiveMargin(12),
    marginLeft: responsiveMargin(12),
  },
  menuItemContainer: {
    borderRadius: responsiveRadius(12),
    marginVertical: responsiveMargin(2),
    marginHorizontal: responsiveMargin(8),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsivePadding(12),
    paddingHorizontal: responsivePadding(12),
  },
  activeMenuItemContainer: {
    backgroundColor: 'rgba(5, 42, 81, 0.05)',
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
  },
  activeMenuItem: {
    backgroundColor: 'transparent',
  },
  iconWrapper: {
    width: responsiveWidth(36),
    height: responsiveWidth(36),
    borderRadius: responsiveRadius(10),
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: responsiveMargin(12),
  },
  activeIconWrapper: {
    backgroundColor: 'rgba(5, 42, 81, 0.1)',
  },
  menuLabel: {
    flex: 1,
    fontSize: responsiveText(15),
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeMenuLabel: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  activeIndicator: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    marginVertical: responsiveMargin(16),
    marginHorizontal: responsiveMargin(24),
  },
  quickActionsGrid: {
    flexDirection: 'row',
    marginTop: responsiveMargin(4),
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: responsiveRadius(16),
    padding: responsivePadding(16),
    alignItems: 'center',
    marginHorizontal: responsiveMargin(8),
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  quickActionIcon: {
    width: responsiveWidth(44),
    height: responsiveWidth(44),
    borderRadius: responsiveRadius(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: responsiveMargin(8),
  },
  quickActionText: {
    fontSize: responsiveText(13),
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
    paddingVertical: responsivePadding(16),
    paddingHorizontal: responsivePadding(24),
  },
  footerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  versionBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    paddingHorizontal: responsivePadding(8),
    paddingVertical: responsivePadding(4),
    borderRadius: responsiveRadius(6),
  },
  versionText: {
    fontSize: responsiveText(11),
    fontWeight: '600',
    color: theme.colors.text.light,
  },
  copyrightText: {
    fontSize: responsiveText(11),
    color: theme.colors.text.light,
  },
});