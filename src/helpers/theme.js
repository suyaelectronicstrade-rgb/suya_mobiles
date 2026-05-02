import { DefaultTheme } from 'react-native-paper';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#052a51',
    accent: '#2CB67D',
    background: '#ffffff',
    surface: '#ffffff',
    text: {
      primary: '#1a1a1a',
      secondary: '#666666',
      light: '#94A1B2',
    },
    card: {
      background: '#ffffff',
      border: '#e0e0e0',
      selected: '#F5F9FF',
    },
    badge: {
      background: '#E3F2FD',
      text: '#1976D2',
    },
    success: {
      light: '#E8F5E9',
      main: '#4CAF50',
      dark: '#388E3C',
    },
    textSecondary: '#94A1B2',
    placeholder: '#cfd0d2',
    error: '#FF6B6B',
    success: '#4ECB71',
    warning: '#FFB84C',
    info: '#73D2DE',
    gradient: {
      start: '#052a51',
      end: '#FFB84C',
    },
  },
  animation: {
    scale: 1.0,
    timing: 300,
    springConfig: {
      damping: 20,
      mass: 1,
      stiffness: 100,
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  glass: {
    background: 'rgba(255, 255, 255, 0.1)',
    border: 'rgba(255, 255, 255, 0.15)',
    blur: 20,
  },
  card: {
    borderRadius: 16,
    shadowColor: '#7F5AF0',
    elevation: 8,
  },
  shadows: {
    light: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    }
  }
};

export default theme;
