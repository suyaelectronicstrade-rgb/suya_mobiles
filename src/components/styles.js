import { StyleSheet, Dimensions } from 'react-native';
import { responsiveHeight, responsiveWidth, responsivePadding, responsiveRadius } from '../helpers/responsiveStyles';
import theme from '../helpers/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    marginBottom: responsiveHeight(theme.spacing.md),
  },
  input: {
    height: responsiveHeight(56),
    backgroundColor: theme.colors.surface,
    borderRadius: responsiveRadius(theme.card.borderRadius),
  },
  menu: {
    width: '100%',
    maxHeight: SCREEN_HEIGHT * 0.4,
    marginTop: responsiveHeight(60),
  },
  menuScroll: {
    maxHeight: SCREEN_HEIGHT * 0.3,
  },
  menuItem: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.placeholder,
  },
  menuItemText: {
    fontSize: responsiveWidth(14),
  },
  helperText: {
    fontSize: responsiveWidth(12),
    marginTop: responsiveHeight(4),
  },
  searchableContainer: {
    marginBottom: responsiveHeight(theme.spacing.md),
    zIndex: 1,
  },
  searchbar: {
    margin: responsivePadding(8),
    elevation: 0,
  }
});
