import { Animated } from 'react-native';

export const fadeIn = (animatedValue, duration = 300) => {
  Animated.timing(animatedValue, {
    toValue: 1,
    duration,
    useNativeDriver: true,
  }).start();
};

export const scaleIn = (animatedValue, duration = 300) => {
  Animated.spring(animatedValue, {
    toValue: 1,
    duration,
    useNativeDriver: true,
    damping: 20,
    stiffness: 90,
  }).start();
};

export const createTabBarAnimation = () => {
  const tabBarAnimation = new Animated.Value(1);
  return {
    transform: [{ scale: tabBarAnimation }],
    opacity: tabBarAnimation,
  };
};

export const createDrawerAnimation = () => {
  const drawerAnimation = new Animated.Value(0);
  
  const animateDrawer = (open) => {
    Animated.spring(drawerAnimation, {
      toValue: open ? 1 : 0,
      useNativeDriver: true,
      ...theme.animation.springConfig,
    }).start();
  };

  return {
    animation: drawerAnimation,
    animateDrawer,
  };
};
