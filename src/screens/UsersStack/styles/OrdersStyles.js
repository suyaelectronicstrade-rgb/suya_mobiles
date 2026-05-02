import { StyleSheet } from 'react-native';
import theme from '../../../helpers/theme';
import { responsiveMargin, responsivePadding, responsiveWidth, responsiveRadius } from '../../../helpers/responsiveStyles';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB', 
  },
  header: {
    paddingHorizontal: responsivePadding(8),
    paddingVertical: responsivePadding(12),
    backgroundColor: theme.colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: responsiveWidth(18),
    fontWeight: '800',
    color: '#111827',
    marginLeft: 4,
  },
  searchContainer: {
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(12),
    backgroundColor: theme.colors.surface,
  },
  searchBar: {
    elevation: 0,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    height: 48,
  },
  filterScrollView: {
    backgroundColor: theme.colors.surface,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  filtersContainer: {
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(12),
    gap: 10,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
  },
  filterChipText: {
    color: '#6B7280',
    fontWeight: '700',
    fontSize: responsiveWidth(12),
  },
  filterChipTextActive: {
    color: '#FFF',
  },
  listContent: {
    padding: responsivePadding(16),
    paddingBottom: 40,
  },
  orderCard: {
    borderRadius: 20,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 0,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  idSection: {
    flex: 1,
  },
  orderIdLabel: {
    fontSize: responsiveWidth(13),
    fontWeight: '900',
    color: '#111827',
  },
  orderDate: {
    fontSize: responsiveWidth(12),
    color: '#6B7280',
    marginTop: 2,
    fontWeight: '500',
  },
  statusBadgeSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeTextSmall: {
    fontSize: responsiveWidth(10),
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    backgroundColor: '#F8FAFC',
    marginVertical: 12,
  },
  productSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
  },
  productInfo: {
    flex: 1,
    marginLeft: 16,
  },
  productName: {
    fontSize: responsiveWidth(15),
    fontWeight: '800',
    color: '#111827',
    marginBottom: 2,
  },
  variant: {
    fontSize: responsiveWidth(13),
    color: '#6B7280',
    marginBottom: 4,
  },
  finalPrice: {
    fontSize: responsiveWidth(18),
    fontWeight: '900',
    color: theme.colors.primary,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  deliveryText: {
    marginLeft: 10,
    fontSize: responsiveWidth(12),
    fontWeight: '700',
    flex: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 12,
    color: '#6B7280',
    fontSize: 15,
    fontWeight: '600',
  },
  errorText: {
    color: theme.colors.error,
    marginTop: 16,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
  },
  retryButton: {
    marginTop: 20,
    borderRadius: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  clearButton: {
    marginTop: 24,
    borderRadius: 12,
  }
});