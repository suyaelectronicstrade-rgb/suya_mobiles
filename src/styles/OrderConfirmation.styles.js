import { StyleSheet, Dimensions } from 'react-native';
import theme from '../helpers/theme';
import {
  responsiveWidth,
  responsiveHeight,
  responsivePadding,
  responsiveMargin,
} from '../helpers/responsiveStyles';

const { width } = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },

  // Simple Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsivePadding(4),
    height: responsiveHeight(64),
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: responsiveWidth(17),
    fontWeight: '700',
    color: '#000000',
    flex: 1,
  },
  processingIndicator: {
    marginRight: responsiveMargin(16),
    backgroundColor: '#FFF7ED',
    paddingHorizontal: responsivePadding(12),
    paddingVertical: responsivePadding(4),
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFEDD5',
  },
  processingText: {
    fontSize: responsiveWidth(11),
    color: '#9A3412',
    fontWeight: '700',
    textTransform: 'uppercase',
  },

  // Minimal Device Card
  deviceCard: {
    margin: responsiveMargin(16),
    padding: responsivePadding(24),
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  deviceImageContainer: {
    width: responsiveWidth(120),
    height: responsiveWidth(120),
    marginBottom: responsiveMargin(16),
  },
  deviceImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  modelName: {
    fontSize: responsiveWidth(20),
    fontWeight: '800',
    color: '#000000',
    textAlign: 'center',
  },

  // Static Loading Component
  loadingContainer: {
    marginTop: responsiveMargin(24),
    alignItems: 'center',
    width: '100%',
  },
  iconWrapper: {
    width: 80,
    height: 80,
    backgroundColor: '#F0F7FF',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveMargin(20),
    alignSelf: 'center',
  },
  loadingContent: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  loadingTextContainer: {
    alignItems: 'center',
    paddingHorizontal: responsivePadding(16),
  },
  loadingTitle: {
    fontSize: responsiveWidth(17),
    fontWeight: '700',
    color: '#000000',
    marginBottom: responsiveMargin(6),
  },
  loadingSubtitle: {
    fontSize: responsiveWidth(13),
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
  directProcessingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: responsiveMargin(20),
    paddingHorizontal: responsivePadding(12),
    paddingVertical: responsivePadding(6),
    backgroundColor: '#F0FDF4',
    borderRadius: 8,
  },
  directProcessingText: {
    marginLeft: responsiveMargin(8),
    fontSize: responsiveWidth(12),
    color: '#166534',
    fontWeight: '600',
  },

  // Static Success Component
  successContainer: {
    marginTop: responsiveMargin(24),
    alignItems: 'center',
    width: '100%',
  },
  successIcon: {
    marginBottom: responsiveMargin(12),
  },
  successTitle: {
    fontSize: responsiveWidth(22),
    fontWeight: '800',
    color: '#000000',
    marginBottom: responsiveMargin(4),
  },
  successSubtitle: {
    fontSize: responsiveWidth(14),
    color: '#64748B',
    marginBottom: responsiveMargin(20),
  },
  priceContainer: {
    backgroundColor: theme.colors.successContainer || '#F0FDF4',
    paddingVertical: responsivePadding(20),
    paddingHorizontal: responsivePadding(48),
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.success || '#DCFCE7',
  },
  priceLabel: {
    fontSize: responsiveWidth(11),
    color: theme.colors.onSuccessContainer || '#166534',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: responsiveMargin(2),
  },
  finalPrice: {
    fontSize: responsiveWidth(34),
    fontWeight: '900',
    color: theme.colors.success || '#166534',
  },

  // Information Card
  termsCard: {
    margin: responsiveMargin(16),
    marginTop: 0,
    padding: responsivePadding(20),
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  termsTitle: {
    fontSize: responsiveWidth(15),
    fontWeight: '700',
    color: '#000000',
    marginBottom: responsiveMargin(16),
  },
  termsList: {
    gap: 12,
  },
  termItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  termText: {
    fontSize: responsiveWidth(13),
    color: '#475569',
    marginLeft: responsiveMargin(12),
    fontWeight: '500',
  },

  // Footer
  footer: {
    padding: responsivePadding(16),
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  confirmButton: {
    height: responsiveHeight(54),
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    elevation: 2,
  },
  confirmButtonLabel: {
    color: '#FFFFFF',
    fontSize: responsiveWidth(15),
    fontWeight: '800',
  },
  cancelButton: {
    height: responsiveHeight(54),
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: theme.colors.outline || '#F1F1F1',
    justifyContent: 'center',
    marginTop: responsiveMargin(12),
  },
  cancelButtonLabel: {
    color: theme.colors.primary,
    fontSize: responsiveWidth(15),
    fontWeight: '700',
  },
  waitingButton: {
    height: responsiveHeight(52),
    borderRadius: 12,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
  },
  waitingButtonLabel: {
    color: '#A0A0A0',
    fontSize: responsiveWidth(14),
    fontWeight: '600',
  },
  timeoutContainer: {
    marginTop: responsiveMargin(16),
    padding: responsivePadding(12),
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    width: '100%',
  },
  timeoutText: {
    fontSize: responsiveWidth(11),
    color: '#B91C1C',
    textAlign: 'center',
    fontWeight: '500',
  },
});
