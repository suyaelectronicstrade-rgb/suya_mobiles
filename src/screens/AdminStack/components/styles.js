import { StyleSheet } from 'react-native';
import { responsiveWidth, responsiveHeight, responsivePadding } from '../../../helpers/responsiveStyles';
import theme from '../../../helpers/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  modalContainer: {
    backgroundColor: theme.colors.background,
    margin: responsiveWidth(20),
    padding: responsivePadding(theme.spacing.md),
    borderRadius: theme.card.borderRadius,
    maxHeight: '80%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    right: responsiveWidth(16),
    bottom: responsiveHeight(16),
    backgroundColor: theme.colors.primary,
  },
  submitButton: {
    marginTop: responsiveHeight(theme.spacing.lg),
    marginBottom: responsiveHeight(theme.spacing.xl),
  },
  // Form styles
  formContainer: {
    padding: responsivePadding(theme.spacing.md),
  },
  input: {
    marginBottom: responsiveHeight(theme.spacing.md),
  }
});
