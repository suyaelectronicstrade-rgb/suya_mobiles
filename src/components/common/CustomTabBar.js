import React, { useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import theme from '../../helpers/theme';
import { responsiveHeight, responsiveWidth } from '../../helpers/responsiveStyles';

const { width } = Dimensions.get('window');

const CustomTabBar = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets();

  const totalTabs = state.routes.length;
  const tabWidth = width / totalTabs;

  const translateX = useSharedValue(0);

  useEffect(() => {
    translateX.value = withSpring(state.index * tabWidth, {
      damping: 15,
      stiffness: 120,
    });
  }, [state.index, tabWidth]);

  const animatedBubbleStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <View style={[
      styles.container,
      {
        height: responsiveHeight(56) + Math.max(insets.bottom, 4),
        paddingBottom: insets.bottom,
      }
    ]}>
      <Animated.View style={[
        styles.bubbleContainer,
        { width: tabWidth },
        animatedBubbleStyle
      ]}>
        <View style={styles.bubble} />
      </Animated.View>

      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate({ name: route.name, merge: true });
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tabItem}
            activeOpacity={0.8}
          >
            <View style={{ position: 'relative' }}>
              {options.tabBarIcon && options.tabBarIcon({
                color: isFocused ? theme.colors.primary : theme.colors.textSecondary,
                size: responsiveWidth(24)
              })}
              {options.tabBarBadge !== undefined && options.tabBarBadge > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {options.tabBarBadge > 99 ? '99+' : options.tabBarBadge}
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        );

      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    elevation: 8,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderTopWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    zIndex: 1,
  },
  bubbleContainer: {
    position: 'absolute',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    top: 0,
    left: 0,
    zIndex: 0,
  },
  bubble: {
    width: responsiveWidth(54),
    height: responsiveWidth(32),
    borderRadius: responsiveWidth(16),
    backgroundColor: theme.colors.badge?.background || '#E3F2FD',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -10,
    backgroundColor: theme.colors.error || '#FF4444',
    minWidth: responsiveWidth(16),
    height: responsiveWidth(16),
    borderRadius: responsiveWidth(8),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 2,
    borderWidth: 1.5,
    borderColor: 'white',
  },
  badgeText: {
    color: 'white',
    fontSize: responsiveWidth(10),
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default CustomTabBar;
