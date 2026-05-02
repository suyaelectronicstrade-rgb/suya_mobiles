import { StyleSheet, Dimensions } from 'react-native';
import { responsiveWidth, responsiveHeight, responsivePadding, responsiveRadius } from '../../../helpers/responsiveStyles';
import theme from '../../../helpers/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  modalContainer: {
    backgroundColor: theme.colors.background,
    margin: 0,
    padding: 0,
    borderRadius: theme.card.borderRadius,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: SCREEN_HEIGHT * 0.9,
    minHeight: SCREEN_HEIGHT * 0.5,
    borderTopLeftRadius: responsiveRadius(20),
    borderTopRightRadius: responsiveRadius(20),
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  formScrollView: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: responsiveRadius(20),
    borderTopRightRadius: responsiveRadius(20),
  },
  formContainer: {
    padding: responsivePadding(theme.spacing.md),
    gap: responsiveHeight(theme.spacing.sm),
    paddingBottom: responsivePadding(theme.spacing.xl),
  },
  input: {
    marginBottom: responsiveHeight(theme.spacing.md),
    backgroundColor: theme.colors.surface,
    height: responsiveHeight(56),
  },
  submitButton: {
    marginTop: responsiveHeight(theme.spacing.lg),
    marginBottom: responsiveHeight(theme.spacing.xl),
    height: responsiveHeight(48),
    justifyContent: 'center',
  },
  listContainer: {
    padding: responsivePadding(theme.spacing.md),
  },
  card: {
    marginBottom: responsiveHeight(theme.spacing.md),
    elevation: theme.card.elevation,
    borderRadius: responsiveRadius(theme.card.borderRadius),
  },
  cardImage: {
    height: responsiveHeight(200),
    borderTopLeftRadius: responsiveRadius(theme.card.borderRadius),
    borderTopRightRadius: responsiveRadius(theme.card.borderRadius),
  },
  specContainer: {
    marginTop: responsiveHeight(theme.spacing.sm),
    gap: responsiveHeight(4),
  },
  header: {
    backgroundColor: theme.colors.primary,
    elevation: 4,
    height: responsiveHeight(56),
  },
  searchableInput: {
    marginBottom: responsiveHeight(theme.spacing.sm),
  },
  imageSection: {
    marginBottom: responsiveHeight(theme.spacing.md),
    width: '100%',
  },
  errorText: {
    color: theme.colors.error,
    fontSize: responsiveWidth(12),
    marginTop: responsiveHeight(4),
  },
  cardTitle: {
    fontSize: responsiveWidth(18),
    marginBottom: responsiveHeight(4),
  },
  cardText: {
    fontSize: responsiveWidth(14),
    marginBottom: responsiveHeight(2),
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
    width: responsiveWidth(56),
    height: responsiveWidth(56),
    borderRadius: responsiveRadius(28),
    backgroundColor: theme.colors.primary,
  },
  formTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(theme.spacing.md),
    color: theme.colors.primary,
  },
  specGroup: {
    marginBottom: responsiveHeight(theme.spacing.lg),
  },
  specGroupTitle: {
    fontSize: responsiveWidth(16),
    color: theme.colors.text,
    marginBottom: responsiveHeight(theme.spacing.xs),
  },
  divider: {
    marginBottom: responsiveHeight(theme.spacing.sm),
    backgroundColor: theme.colors.primary,
    height: 2,
  },
  specField: {
    marginBottom: responsiveHeight(theme.spacing.sm),
  },
  submitError: {
    color: theme.colors.error,
    fontSize: responsiveWidth(14),
    marginBottom: responsiveHeight(theme.spacing.md),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: responsiveHeight(theme.spacing.lg),
  },
  cancelButton: {
    flex: 1,
    marginRight: responsiveWidth(theme.spacing.sm),
  },
  submitButton: {
    flex: 1,
    marginLeft: responsiveWidth(theme.spacing.sm),
  },
  pickerContainer: {
    padding: responsivePadding(10),
  },
  pickerLabel: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    marginBottom: responsiveHeight(4),
  },
  pickerInput: {
    fontSize: responsiveWidth(16),
    // paddingVertical: responsivePadding(12),
    // paddingHorizontal: responsivePadding(10),
    borderWidth: 1,
    borderColor: theme.colors.placeholder,
    borderRadius: responsiveRadius(10),
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
    height: responsiveHeight(45),
    borderWidth: 0.5,
  },
  pickerIcon: {
    top: 12,
    right: 12,
  },
  formContentContainer: {
    flexGrow: 1,
    paddingBottom: responsiveHeight(theme.spacing.xl),
  },
  pickerModal: {
    backgroundColor: theme.colors.background,
    margin: responsiveWidth(16),
    maxHeight: SCREEN_HEIGHT * 0.7,
    borderRadius: responsiveRadius(theme.card.borderRadius),
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    borderTopLeftRadius: responsiveRadius(20),
    borderTopRightRadius: responsiveRadius(20),
  },
  pickerScroll: {
    maxHeight: SCREEN_HEIGHT * 0.5,
  },
  pickerItem: {
    borderBottomWidth: 0.5,
    borderBottomColor: theme.colors.placeholder,
    paddingVertical: responsivePadding(12),
  },
  searchBar: {
    marginBottom: responsiveHeight(theme.spacing.sm),
    elevation: 0,
    backgroundColor: theme.colors.surface,
    borderRadius: responsiveRadius(theme.card.borderRadius),
  },
  fullScreenModal: {
    flex: 1,
    backgroundColor: theme.colors.background,
    margin: 0,
    padding: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsivePadding(theme.spacing.sm),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.placeholder,
    backgroundColor: theme.colors.surface,
  },
  searchBar: {
    flex: 1,
    elevation: 0,
    backgroundColor: 'transparent',
    borderRadius: 0,
    height: responsiveHeight(48),
  },
  closeButton: {
    marginLeft: responsiveWidth(theme.spacing.sm),
  },
  pickerList: {
    flex: 1,
  },
  pickerListContent: {
    padding: responsivePadding(theme.spacing.sm),
  },
  pickerItem: {
    paddingVertical: responsivePadding(12),
    borderBottomWidth: 0.5,
    borderBottomColor: theme.colors.placeholder,
  },
  fullScreenModal: {
    backgroundColor: theme.colors.background,
    margin: responsiveWidth(16),
    marginBottom: 0,
    maxHeight: SCREEN_HEIGHT * 0.5,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: responsiveRadius(16),
    borderTopRightRadius: responsiveRadius(16),
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsivePadding(12),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.placeholder,
    backgroundColor: theme.colors.surface,
    elevation: 4,
    paddingRight: responsivePadding(theme.spacing.sm),
  },
  searchBar: {
    flex: 1,
    elevation: 0,
    backgroundColor: 'transparent',
    height: responsiveHeight(48),
    marginRight: responsiveWidth(8),
  },
  pickerList: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  pickerItem: {
    borderBottomWidth: 0.5,
    borderBottomColor: theme.colors.placeholder,
    height: responsiveHeight(48),
  },
  pickerItemSelected: {
    backgroundColor: `${theme.colors.primary}10`,
  },
  pickerItemTitle: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
  },
  searchModal: {
    margin: responsiveWidth(16),
    marginTop: responsiveHeight(60), // Avoid keyboard
    backgroundColor: theme.colors.background,
    borderRadius: responsiveRadius(8),
    maxHeight: SCREEN_HEIGHT * 0.6,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsivePadding(8),
    borderBottomWidth: 0.5,
    borderBottomColor: theme.colors.placeholder,
  },
  searchBar: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  listItem: {
    height: responsiveHeight(48),
    justifyContent: 'center',
  },
  searchModal: {
    flex: 1,
    margin: 0,
    backgroundColor: theme.colors.background,
  },
  modalContent: {
    flex: 1,
  },
  flatList: {
    flex: 1,
  },
  listItem: {
    borderBottomWidth: 0.5,
    borderBottomColor: theme.colors.placeholder,
  },
  selectedItem: {
    backgroundColor: `${theme.colors.primary}15`,
  },
  imagePreviewContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: responsiveWidth(8),
    marginBottom: responsiveHeight(theme.spacing.md),
  },
  imagePreview: {
    width: responsiveWidth(80),
    height: responsiveWidth(80),
    borderRadius: responsiveRadius(8),
  },
  removeImageButton: {
    position: 'absolute',
    top: -responsiveHeight(8),
    right: -responsiveWidth(8),
    backgroundColor: theme.colors.error,
    borderRadius: responsiveRadius(12),
  },
  flagsContainer: {
    marginTop: responsiveHeight(theme.spacing.lg),
    backgroundColor: theme.colors.surface,
    borderRadius: responsiveRadius(8),
    padding: responsivePadding(theme.spacing.md),
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(theme.spacing.sm),
  },
  radioLabel: {
    fontSize: responsiveWidth(16),
  },
  radioOptions: {
    flexDirection: 'row',
  },
  checkboxRow: {
    borderTopWidth: 0.5,
    borderTopColor: theme.colors.placeholder,
    paddingVertical: responsivePadding(theme.spacing.sm),
  },
});
