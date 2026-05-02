import { StyleSheet } from "react-native";
import {
  responsiveWidth,
  responsiveHeight,
  responsivePadding,
  responsiveMargin,
  responsiveRadius
} from '../helpers/responsiveStyles';
import theme from '../helpers/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.primary,
    paddingTop: responsiveHeight(4),
    paddingBottom: responsivePadding(10),
    paddingHorizontal: responsivePadding(8),
    borderBottomLeftRadius: responsiveRadius(12),
    borderBottomRightRadius: responsiveRadius(12),
    ...theme.shadows.medium,
  },

  headerLeft: {
    width: responsiveWidth(48),
  },
  headerTitle: {
    fontSize: responsiveWidth(14),
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },


  headerRight: {
    width: responsiveWidth(50),
    alignItems: 'flex-end',
    paddingRight: responsivePadding(16),
  },
  headerProgress: {
    color: '#FFFFFF',
    fontSize: responsiveWidth(12),
    fontWeight: '600',
    opacity: 0.9,
  },
  progressBarContainer: {
    paddingHorizontal: responsivePadding(24),
    marginTop: responsiveMargin(-12),
    zIndex: 10,
  },
  progressBar: {
    height: responsiveHeight(4),
    borderRadius: responsiveRadius(4),
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  scrollContainer: {
    flex: 1,
  },
  sectionContainer: {
    padding: responsivePadding(16),
  },
  sectionTitle: {
    fontSize: responsiveWidth(18),
    fontWeight: '800',
    marginBottom: responsiveMargin(4),
    color: theme.colors.primary,
    letterSpacing: -0.2,
  },
  sectionDescription: {
    fontSize: responsiveWidth(13),
    color: theme.colors.textSecondary,
    marginBottom: responsiveMargin(20),
    lineHeight: responsiveHeight(18),
  },
  // Generic Card Style (for General Questions)
  card: {
    marginBottom: responsiveMargin(12),
    borderRadius: responsiveRadius(12),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    overflow: 'hidden',
  },
  cardTitle: {
    fontSize: responsiveWidth(15),
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: responsiveMargin(2),
  },
  cardDescription: {
    fontSize: responsiveWidth(12),
    color: theme.colors.textSecondary,
    marginBottom: responsiveMargin(12),
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: responsiveRadius(10),
    padding: responsivePadding(2),
  },
  radioOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsivePadding(10),
    paddingHorizontal: responsivePadding(6),
    borderRadius: responsiveRadius(8),
  },
  radioOptionSelected: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  radioLabel: {
    flexShrink: 1,
    fontSize: responsiveWidth(13),
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginLeft: responsiveMargin(4),
    lineHeight: responsiveHeight(17),
  },
  radioLabelSelected: {
    color: theme.colors.primary,
    fontWeight: '700',
  },

  // Defect Cards (Grid items)
  defectCardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  defectCard: {
    width: '48.5%', // Reliable 2-column layout
    backgroundColor: '#FFFFFF',
    borderRadius: responsiveRadius(16),
    marginBottom: responsiveMargin(12),
    borderWidth: 1.2,
    borderColor: '#F0F0F0',
    overflow: 'hidden',
  },
  defectCardSelected: {
    borderColor: "#BEE3F8",
    backgroundColor: '#F0F7FF',
  },
  defectImage: {
    width: '100%',
    height: responsiveHeight(100),
    backgroundColor: '#FBFBFB',
  },
  defectTextContainer: {
    padding: responsivePadding(10),
    paddingVertical: responsivePadding(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  defectLabel: {
    fontSize: responsiveWidth(12),
    fontWeight: '600',
    color: theme.colors.primary,
    textAlign: 'center',
    lineHeight: responsiveHeight(16),
  },

  defectLabelSelected: {
    color: theme.colors.primary,
    fontWeight: '800',
  },
  checkboxContainer: {
    position: 'absolute',
    top: 6,
    right: 6,
    zIndex: 1,
  },
  checkmark: {
    width: responsiveWidth(20),
    height: responsiveWidth(20),
    borderRadius: responsiveRadius(10),
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: responsiveWidth(12),
    fontWeight: 'bold',
  },

  // Detail Section (e.g. nested options)
  detailSection: {
    marginBottom: responsiveMargin(24),
  },
  detailSectionTitle: {
    fontSize: responsiveWidth(15),
    fontWeight: '700',
    marginBottom: responsiveMargin(6),
    color: theme.colors.primary,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
    paddingLeft: responsivePadding(10),
  },
  detailSectionDescription: {
    fontSize: responsiveWidth(12),
    color: theme.colors.textSecondary,
    marginBottom: responsiveMargin(14),
  },

  // Footer & Buttons
  footer: {
    padding: responsivePadding(16),
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  nextButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: responsiveRadius(12),
    height: responsiveHeight(48),
    justifyContent: 'center',
    width: '100%',
  },
  nextButtonLabel: {
    fontSize: responsiveWidth(14),
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0.3,
  },


  // Summary Screen Specific
  summaryContainer: {
    padding: responsivePadding(16),
  },
  summaryTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: '800',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: responsiveMargin(16),
  },
  deviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: responsiveRadius(16),
    marginBottom: responsiveMargin(16),
    alignItems: 'center',
    padding: responsivePadding(12),
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  deviceImage: {
    width: responsiveWidth(160),
    height: responsiveHeight(160),
    marginBottom: responsiveMargin(12),
  },
  modelTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '800',
    color: theme.colors.primary,
    textAlign: 'center',
  },
  variantLabel: {
    fontSize: responsiveWidth(13),
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  summarySection: {
    backgroundColor: '#FFFFFF',
    borderRadius: responsiveRadius(16),
    padding: responsivePadding(16),
    marginBottom: responsiveMargin(24),
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  summaryHeading: {
    fontSize: responsiveWidth(15),
    fontWeight: '700',
    marginBottom: responsiveMargin(12),
    color: theme.colors.primary,
  },
  sectionHeader: {
    marginBottom: responsiveMargin(8),
    borderRadius: responsiveRadius(12),
    backgroundColor: '#F8F9FA',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  sectionHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsivePadding(8),
    paddingHorizontal: responsivePadding(12),
  },
  sectionContent: {
    backgroundColor: '#FFFFFF',
    paddingBottom: responsivePadding(4),
  },
  sellButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: responsiveRadius(12),
    height: responsiveHeight(48),
    justifyContent: 'center',
    marginTop: responsiveMargin(12),
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderRadius: responsiveRadius(10),
    marginBottom: responsiveMargin(12),
    fontSize: 14,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: responsiveWidth(11),
    marginTop: responsiveMargin(-10),
    marginBottom: responsiveMargin(10),
    marginLeft: responsiveMargin(4),
  },


  // Warranty Card styles
  warrantyCard: {
    marginVertical: responsiveMargin(8),
    borderRadius: responsiveRadius(16),
    backgroundColor: '#FFFFFF',
    ...theme.shadows.light,
    borderWidth: 2,
    borderColor: '#EEEEEE',
  },
  warrantyCardSelected: {
    borderColor: "#BEE3F8",
    backgroundColor: '#F0F7FF',
  },
  warrantyCardContent: {
    padding: responsivePadding(20),
  },
  warrantyTitle: {
    fontSize: responsiveWidth(18),
    fontWeight: '700',
    color: theme.colors.primary,
  },
  warrantyDescription: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textSecondary,
    marginTop: responsiveMargin(4),
  },

  imagesScrollView: {
    marginVertical: responsiveMargin(12),
  },
  imageContainer: {
    marginRight: responsiveMargin(12),
    alignItems: 'center',
  },
  devicePhotoThumbnail: {
    width: responsiveWidth(120),
    height: responsiveWidth(120),
    borderRadius: responsiveRadius(16),
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  imageLabel: {
    fontSize: responsiveWidth(12),
    color: theme.colors.textSecondary,
    marginTop: responsiveMargin(4),
    fontWeight: '600',
  },

  // Image Upload Styles
  imageUploadGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: responsiveMargin(12),
  },
  imageUploadCard: {
    width: (responsiveWidth(390) - responsivePadding(48)) / 2,
    marginBottom: responsiveMargin(16),
  },
  imageAngleLabel: {
    fontSize: responsiveWidth(12),
    marginBottom: responsiveMargin(6),
    color: '#444',
    fontWeight: '600',
    textAlign: 'center',
  },
  uploadImageWrapper: {
    position: 'relative',
    borderRadius: responsiveRadius(12),
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: '#EEEEEE',
  },
  uploadedImage: {
    width: '100%',
    height: responsiveHeight(110),
  },
  imageRemoveBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  imageUploadPlaceholder: {
    width: '100%',
    height: responsiveHeight(110),
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    borderRadius: responsiveRadius(12),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FBFBFB',
  },
  uploadPlaceholderText: {
    marginTop: responsiveMargin(6),
    color: theme.colors.primary,
    fontSize: responsiveWidth(12),
    fontWeight: '600',
  },
  priceHighlightContainer: {
    marginTop: responsiveMargin(16),
    padding: responsivePadding(20),
    backgroundColor: '#F8FBFF',
    borderRadius: responsiveRadius(16),
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: '#E1EFFE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  priceHighlightLabel: {
    fontSize: responsiveWidth(13),
    color: '#4B5563',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: responsiveMargin(6),
  },
  priceHighlightValue: {
    fontSize: responsiveWidth(28),
    fontWeight: '900',
    color: theme.colors.primary,
    marginBottom: responsiveMargin(8),
  },
  priceHighlightBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: responsivePadding(12),
    paddingVertical: responsivePadding(6),
    borderRadius: responsiveRadius(30),
    borderWidth: 1,
    borderColor: '#D1E9FF',
  },
  priceHighlightBadgeText: {
    fontSize: responsiveWidth(11),
    fontWeight: '700',
    color: theme.colors.primary,
    marginLeft: responsiveMargin(4),
  },
  reviewOptionContainer: {
    padding: responsivePadding(12),
    backgroundColor: '#F9FAFB',
    borderRadius: responsiveRadius(12),
    marginTop: responsiveMargin(8),
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  reviewOptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  reviewOptionTitle: {
    fontSize: responsiveWidth(14),
    fontWeight: '700',
    color: theme.colors.primary,
  },
  reviewOptionSubtitle: {
    fontSize: responsiveWidth(11),
    color: theme.colors.textSecondary,
    lineHeight: 14,
    marginTop: 2,
  },
  checkboxBase: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  successCard: {
    padding: responsivePadding(24),
    backgroundColor: '#F0FDF4',
    borderRadius: responsiveRadius(16),
    alignItems: 'center',
    marginVertical: responsiveMargin(16),
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  successTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: '800',
    color: '#166534',
    marginTop: responsiveMargin(8),
  },
  successSubtitle: {
    fontSize: responsiveWidth(14),
    color: '#15803D',
    textAlign: 'center',
    marginTop: responsiveMargin(4),
  },
  summaryFooter: {
    padding: responsivePadding(16),
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});
