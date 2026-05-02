import { StyleSheet } from "react-native";
import { responsiveWidth, responsivePadding } from '../../../helpers/responsiveStyles';
import theme from "../../../helpers/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    flex: 1,
  },
  searchBar: {
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: '#fff',
  },
  segmentedButtons: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  listContainer: {
    padding: 5,
  },
  imagePreviewContainer: {
    alignItems: 'center',
    width: '100%',
  },
  imageActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
  },
  uploadedImage: {
    width: 200,
    height: 200,
    resizeMode: 'contain',
    borderRadius: 8,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    width: '48%', // Two columns with spacing
    marginBottom: 15,
  },
  brandCard: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    elevation: 4,
    backgroundColor: '#fff',
  },
  brandImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
  },
  brandName: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    color: '#333',
  },
  dataCell: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  dialogInput: {
    marginBottom: responsivePadding(16),
    fontSize: responsiveWidth(14),
    backgroundColor: 'white',
  },
  defectsContainer: {
    padding: 16,
  },
  defectsCard: {
    marginBottom: 16,
  },
  categoryTitle: {
    fontSize: 18,
    marginTop: 8,
    marginBottom: 4,
  },
  divider: {
    marginBottom: 8,
  },
  categoryDivider: {
    marginVertical: 16,
  },
  defectItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  defectName: {
    flex: 1,
  },
  defectValue: {
    fontWeight: 'bold',
  },
  editButton: {
    marginRight: 16,
  },
  defectDialog: {
    maxHeight: '80%',
  },
  defectEditItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  defectEditName: {
    flex: 1,
    marginRight: 16,
  },
  percentageInput: {
    width: 80,
  },
  brandImage: {
    width: 40,
    height: 40,
    marginRight: 10,
    borderRadius: 20
  },
  imageUploadContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  uploadedImage: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginBottom: 8,
  },
  deleteImageButton: {
    position: 'absolute',
    right: -8,
    top: -8,
    backgroundColor: 'white',
  },
  dialogContent: {
    flex: 1,
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(16),
    width: '100%',
    backgroundColor: '#fff',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 999,
  },
  keyboardAvoidingView: {
    height: '100%',
    flex: 1,
    width: '100%',
  },
  // Modal specific styles
  dialog: {
    alignSelf: 'center',
    width: 350,
    maxWidth: 350,
    minWidth: 350,
    maxHeight: 700,
    minHeight: 700,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 10,
    justifyContent: 'center',
  },
  seriesChipsOuterContainer: {
    marginBottom: 10,
  },
  seriesChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 8,
  },
  chip: {
    marginRight: 4,
    marginBottom: 4,
    backgroundColor: '#f0f0f0',
  },
  chipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  chipContentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipText: {
    fontSize: 12,
    color: '#333',
  },
  chipTextSelected: {
    color: '#fff',
  },
});