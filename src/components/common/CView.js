import React from 'react';
import { ScrollView, View, StyleSheet, StatusBar, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@react-navigation/native';
import theme from '../../helpers/theme';

const CView = ({
  children,
  scroll = false,
  style = {},
  contentContainerStyle = {},
  backgroundColor = theme.colors.background,
  statusBarStyle = 'dark-content',
  edges = ['top'],
  bottomGapOffset = 16,
}) => {
  const { colors, dark } = useTheme();
  const bg = backgroundColor || colors.background;

  const Wrapper = scroll ? ScrollView : View;

  // React Native's Native SafeAreaView reliably measures the nav bar inset.
  // HOWEVER, because footers naturally have their own `padding: 16` inside your screens,
  // those 16px visually stack on top of the native nav bar inset.
  // We use this negative margin offset to sink the Wrapper perfectly flush against the nav bar.
  const wrapperStyle = [
    styles.wrapper,
    { backgroundColor: bg },
    edges.includes('bottom') && Platform.OS === 'android' ? { marginBottom: -bottomGapOffset } : null,
    style
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]} edges={edges}>
      <StatusBar
        barStyle={statusBarStyle}
        backgroundColor={Platform.OS === 'android' ? bg : undefined}
        translucent={Platform.OS === 'android'}
        animated={Platform.OS === 'android'}
        hidden={false}
      />
      <Wrapper
        style={wrapperStyle}
        contentContainerStyle={scroll ? [styles.contentContainer, contentContainerStyle] : undefined}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </Wrapper>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  wrapper: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    flexGrow: 1,
  },
});

export default CView;
