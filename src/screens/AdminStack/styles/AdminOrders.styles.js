import { StyleSheet } from 'react-native';
import theme from '../../../helpers/theme';
import {
  responsiveWidth,
  responsiveHeight,
  responsivePadding,
  responsiveRadius,
  responsiveFontSize
} from '../../../helpers/responsiveStyles';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },

  // Header & Filter Section
  filterContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: responsivePadding(16),
    paddingBottom: responsivePadding(14),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    elevation: 0,
    zIndex: 10,
  },

  typeTabsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: responsiveWidth(8),
    marginTop: responsivePadding(4),
  },

  typeButton: {
    flex: 1,
    borderRadius: responsiveRadius(8),
    height: responsiveHeight(36),
    justifyContent: 'center',
  },

  typeButtonFirst: {
    borderTopLeftRadius: responsiveRadius(8),
    borderBottomLeftRadius: responsiveRadius(8),
  },

  typeButtonLast: {
    borderTopRightRadius: responsiveRadius(8),
    borderBottomRightRadius: responsiveRadius(8),
  },

  // List Container
  content: {
    flex: 1,
    flexDirection: 'row',
  },

  listContainer: {
    paddingHorizontal: responsivePadding(12),
    paddingTop: responsivePadding(8),
    paddingBottom: responsivePadding(24),
    flexGrow: 1,
  },

  // Section Headers
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: responsivePadding(14),
    paddingVertical: responsivePadding(10),
    marginTop: responsivePadding(16),
    marginHorizontal: responsivePadding(2),
    backgroundColor: '#FFFFFF',
    borderRadius: responsiveRadius(10),
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    elevation: 0,
  },

  dateHeaderContent: {
    flex: 1,
  },

  dateHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: responsiveWidth(8),
  },

  todayBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: responsivePadding(8),
    paddingVertical: responsivePadding(2),
    borderRadius: responsiveRadius(6),
  },

  todayText: {
    color: theme.colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },

  collapsedDateHeader: {
    backgroundColor: '#FAFAFA',
    opacity: 0.9,
    borderLeftColor: '#E0E0E0',
  },

  dateText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
  },

  dateCount: {
    fontSize: 11,
    color: '#757575',
    fontWeight: '500',
    marginTop: 1,
  },

  // Horizontal Date Picker Styles (COMPACT)
  horizontalDateContainer: {
    marginBottom: responsivePadding(10),
    marginTop: responsivePadding(2),
  },

  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsivePadding(6),
  },

  datePickerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#444',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  allOrdersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsivePadding(12),
    paddingVertical: responsivePadding(6),
    borderRadius: responsiveRadius(8),
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },

  allOrdersButtonActive: {
    backgroundColor: theme.colors.primary + '15',
    borderColor: theme.colors.primary,
  },

  allOrdersText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#495057',
  },

  allOrdersTextActive: {
    color: theme.colors.primary,
  },

  dateScrollContent: {
    paddingVertical: responsivePadding(2),
    gap: responsiveWidth(8),
  },

  dateItem: {
    width: responsiveWidth(54),
    height: responsiveHeight(68),
    borderRadius: responsiveRadius(12),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F3F5',
    elevation: 0,
  },

  dateItemActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
    elevation: 2,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  dateItemToday: {
    borderColor: theme.colors.primary,
    borderWidth: 1.2,
  },

  dateItemDay: {
    fontSize: 9,
    fontWeight: '700',
    color: '#9E9E9E',
    textTransform: 'uppercase',
    marginBottom: 2,
  },

  dateItemDate: {
    fontSize: 16,
    fontWeight: '800',
    color: '#212121',
  },

  dateItemMonth: {
    fontSize: 9,
    fontWeight: '700',
    color: '#9E9E9E',
    marginTop: 1,
  },

  dateItemTextActive: {
    color: '#FFFFFF',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: responsiveRadius(16),
    padding: responsivePadding(20),
    width: '90%',
    maxHeight: '80%',
  },

  // Empty State
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsivePadding(40),
    paddingVertical: responsiveHeight(80),
  },

  emptyStateText: {
    fontSize: 15,
    color: '#9E9E9E',
    textAlign: 'center',
    fontWeight: '600',
    lineHeight: 22,
  },

  loadingMore: {
    paddingVertical: responsivePadding(16),
    alignItems: 'center',
  },

  loadingMoreText: {
    marginTop: responsivePadding(4),
    fontSize: 12,
    color: '#9E9E9E',
    fontWeight: '600',
  },
});