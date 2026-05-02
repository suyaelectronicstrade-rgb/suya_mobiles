import React, { useEffect } from 'react';
import { StyleSheet, Animated } from 'react-native';
import { responsiveHeight, responsiveWidth } from '../helpers/responsiveStyles';
import theme from '../helpers/theme';
import CView from '../components/common/CView';

const SplashScreen = () => {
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
    ]).start();
  }, []);

  return (
    <CView style={styles.container}>
      <Animated.Image
        source={require('../assets/images/images/logo.png')}
        style={[
          styles.logo,
          {
            transform: [{ scale: logoScale }],
          },
        ]}
        resizeMode="contain"
      />
    </CView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
  },
  logo: {
    width: responsiveWidth(200),
    height: responsiveHeight(200),
  },
});

export default SplashScreen;
