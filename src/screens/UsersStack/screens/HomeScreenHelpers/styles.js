// HomeScreen/styles/homeStyles.js
import { StyleSheet, Platform } from 'react-native';
import theme from '../../../../helpers/theme';
import { responsiveWidth, responsiveHeight, responsivePadding, responsiveMargin, responsiveRadius } from '../../../../helpers/responsiveStyles';

// Simple shadow
const shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  }
};

// Header Styles - Simpler & Cleaner
export const headerStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(8), // Reduced
  },
  leftIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: responsiveMargin(8),
  },
  menuButton: {
    padding: responsivePadding(6),
    borderRadius: responsiveRadius(8),
  },
  logo: {
    width: responsiveWidth(90), // Smaller
    height: responsiveHeight(30),
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: responsiveMargin(4),
  },
  iconButton: {
    width: responsiveWidth(36),
    height: responsiveWidth(36),
    borderRadius: responsiveRadius(18),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: responsiveWidth(16),
    height: responsiveWidth(16),
    borderRadius: responsiveWidth(8),
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'white',
  },
  badgeText: {
    color: 'white',
    fontSize: responsiveWidth(8),
    fontWeight: 'bold',
  },
});

// Search Bar Styles - More Compact
export const searchBarStyles = StyleSheet.create({
  container: {
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(10), // Reduced
    backgroundColor: 'white',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: responsivePadding(12),
    borderRadius: responsiveRadius(12),
    height: responsiveHeight(44), // Smaller
  },
  input: {
    flex: 1,
    marginLeft: responsiveMargin(8),
    fontSize: responsiveWidth(14),
    color: theme.colors.text.primary,
  },
  filterButton: {
    padding: responsivePadding(4),
  },
});

// Category Tabs Styles - Smaller & Simpler
export const categoryTabsStyles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    paddingVertical: responsivePadding(4),
  },
  scrollContent: {
    paddingHorizontal: responsivePadding(16),
    gap: responsiveMargin(8), // Closer
    paddingBottom: responsivePadding(4),
  },
  tab: {
    flexDirection: 'row', // Horizontal chip style
    alignItems: 'center',
    paddingVertical: responsivePadding(6),
    paddingHorizontal: responsivePadding(12),
    borderRadius: responsiveRadius(20),
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedTab: {
    backgroundColor: 'white',
    borderColor: theme.colors.primary,
    ...shadow.sm,
  },
  tabImage: {
    width: responsiveWidth(18), // Much smaller
    height: responsiveWidth(18),
    marginRight: responsiveMargin(6),
  },
  tabImagePlaceholder: {
    width: responsiveWidth(18),
    height: responsiveWidth(18),
    borderRadius: responsiveRadius(9),
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveMargin(6),
  },
  selectedTabImagePlaceholder: {
    backgroundColor: theme.colors.primary + '15',
  },
  tabImagePlaceholderText: {
    fontSize: responsiveWidth(10),
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  selectedTabImagePlaceholderText: {
    color: theme.colors.primary,
  },
  tabText: {
    fontSize: responsiveWidth(12),
    fontWeight: '500',
    color: '#6B7280',
  },
  selectedTabText: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  loadingTab: {
    width: responsiveWidth(70),
    height: responsiveHeight(30),
    borderRadius: responsiveRadius(15),
    backgroundColor: '#E5E7EB',
  },
});

// Promo Carousel Styles - Simplified
export const promoCarouselStyles = StyleSheet.create({
  container: {
    marginTop: responsiveHeight(4),
    marginBottom: 0, // Removed bottom margin
  },
  slideContainer: {
    paddingHorizontal: responsivePadding(8),
  },
  promoCard: {
    borderRadius: responsiveRadius(20),
    overflow: 'hidden',
    height: responsiveHeight(160), // Smaller
    ...shadow.md,
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  contentSection: {
    flex: 1,
    padding: responsivePadding(16),
    zIndex: 2,
    justifyContent: 'center',
  },
  textContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: responsiveWidth(20), // Smaller
    fontWeight: 'bold',
    color: 'white',
  },
  subtitle: {
    fontSize: responsiveWidth(14),
    fontWeight: '600',
    color: 'white',
    opacity: 0.9,
  },
  description: {
    fontSize: responsiveWidth(11),
    color: 'white',
    opacity: 0.8,
  },
  bottomContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  codeContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: responsivePadding(8),
    paddingVertical: responsivePadding(4),
    borderRadius: responsiveRadius(6),
  },
  codeText: {
    fontSize: responsiveWidth(12),
    fontWeight: 'bold',
    color: 'white',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: responsivePadding(12),
    paddingVertical: responsivePadding(6),
    borderRadius: responsiveRadius(10),
  },
  ctaText: {
    fontSize: responsiveWidth(12),
    fontWeight: 'bold',
    color: '#111827ae',
  }
});

// Sell Cash Section Styles - Focused & Clean
export const sellCashStyles = StyleSheet.create({
  container: {
    paddingHorizontal: responsivePadding(16),
    paddingTop: 0, // Removed top padding
    paddingBottom: responsivePadding(8),
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveMargin(12),
  },
  title: {
    fontSize: responsiveWidth(16),
    fontWeight: '700',
    color: '#111827',
  },
  viewAllText: {
    fontSize: responsiveWidth(12),
    fontWeight: '600',
    color: theme.colors.primary,
  },
  grid: {
    // paddingVertical: 4
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: responsiveMargin(12),
  },
  categoryCard: {
    width: '23%',
    alignItems: 'center',
  },
  imageContainer: {
    width: responsiveWidth(54), // Smaller
    height: responsiveWidth(54),
    borderRadius: responsiveRadius(12),
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveMargin(6),
    borderWidth: 1,
    borderColor: '#F3F4F6',
    position: 'relative',
    overflow: 'visible',
  },
  categoryImage: {
    width: '60%',
    height: '60%',
  },
  trendingBadge: {
    position: 'absolute',
    top: -2, // Adjusted from -4
    right: -2, // Adjusted from -4
    backgroundColor: '#EF4444',
    width: responsiveWidth(16), // Slightly smaller
    height: responsiveWidth(16),
    borderRadius: responsiveWidth(8),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'white',
    zIndex: 10, // Ensure it's on top
  },
  categoryName: {
    fontSize: responsiveWidth(11),
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  categorySubtext: {
    fontSize: responsiveWidth(9),
    color: theme.colors.primary,
    fontWeight: '500',
  },
});

// Quick Actions Styles
export const quickActionsStyles = StyleSheet.create({
  container: {
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(12),
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveMargin(12),
  },
  title: {
    fontSize: responsiveWidth(16),
    fontWeight: '700',
    color: '#111827',
  },
  scrollContent: {
    gap: responsiveMargin(10),
  },
  actionCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
    paddingVertical: responsivePadding(12),
    paddingHorizontal: responsivePadding(8),
    borderRadius: responsiveRadius(16),
    width: responsiveWidth(80), // More compact
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  iconContainer: {
    width: responsiveWidth(36),
    height: responsiveWidth(36),
    borderRadius: responsiveRadius(12),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveMargin(6),
  },
  actionText: {
    fontSize: responsiveWidth(11),
    fontWeight: '600',
    color: '#4B5563',
    textAlign: 'center',
  },
});

export default {
  headerStyles,
  searchBarStyles,
  categoryTabsStyles,
  promoCarouselStyles,
  quickActionsStyles,
  sellCashStyles,
};