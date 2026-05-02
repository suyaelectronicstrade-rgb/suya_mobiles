import { StyleSheet, Dimensions } from "react-native";
import theme from "../helpers/theme";
import { responsiveHeight, responsiveMargin, responsivePadding, responsiveRadius, responsiveWidth } from "../helpers/responsiveStyles";

const { width: screenWidth } = Dimensions.get('window');

export const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1
  },
  heading: {
    textAlign: 'center',
    marginTop: responsiveMargin(8),
    marginBottom: responsiveMargin(4),
    fontSize: responsiveWidth(22),
    fontWeight: 'bold',
    color: '#000000',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: responsiveMargin(12),
    fontSize: responsiveWidth(14),
    color: theme.colors.textSecondary,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: responsivePadding(20),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    padding: responsivePadding(16),
    elevation: 2
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  iconButton: {
    padding: 8,
    marginLeft: 8
  },
  searchContainer: {
    padding: responsivePadding(12),
    backgroundColor: theme.colors.surface
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    paddingHorizontal: responsivePadding(16),
    borderRadius: responsiveRadius(8),
    height: responsiveHeight(45),
    borderWidth: 1,
    borderColor: theme.colors.placeholder
  },
  searchInput: {
    flex: 1,
    marginLeft: responsiveMargin(12),
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    height: '100%',
    padding: 0
  },
  categoriesContainer: {
    height: responsiveHeight(90),
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.placeholder,
    justifyContent: 'center'
  },
  categoriesContent: {
    paddingHorizontal: responsivePadding(12),
    alignItems: 'center'
  },
  categoryChip: {
    padding: responsivePadding(10),
    backgroundColor: theme.colors.background,
    borderRadius: responsiveRadius(10),
    marginRight: responsiveMargin(8),
    borderWidth: 1,
    borderColor: theme.colors.placeholder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCategoryChip: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryImage: {
    width: responsiveWidth(40),
    height: responsiveHeight(40),
  },
  phonesContainer: {
    paddingBottom: responsivePadding(80),
    paddingHorizontal: responsivePadding(2),
    paddingTop: responsivePadding(10)
  },
  phoneGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: responsivePadding(8)
  },
  sectionContainer: {
    marginBottom: responsiveMargin(16),
    paddingHorizontal: responsivePadding(4),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveMargin(8),
    paddingHorizontal: responsivePadding(4),
  },
  sectionTitle: {
    fontSize: responsiveWidth(18),
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  showMoreText: {
    color: theme.colors.primary,
    fontWeight: '600',
    fontSize: responsiveWidth(14),
  },
  carouselContainer: {
    height: responsiveHeight(280),
  },
  flashListContent: {
    paddingHorizontal: responsivePadding(4),
  },
  cardWrapper: {
    marginRight: responsiveMargin(8),
    width: Math.min(screenWidth * 0.4, 160),
    minWidth: 140,
    maxWidth: 170,
  },
  bottomPadding: {
    paddingBottom: responsivePadding(20),
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: responsiveMargin(16),
    fontSize: responsiveWidth(16),
    color: theme.colors.textSecondary,
  },
  errorText: {
    marginTop: responsiveMargin(16),
    fontSize: responsiveWidth(16),
    color: theme.colors.error,
    textAlign: 'center',
    paddingHorizontal: responsivePadding(20),
  },
  retryButton: {
    marginTop: responsiveMargin(16),
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsivePadding(40),
  },
  emptyTitle: {
    fontSize: responsiveWidth(18),
    fontWeight: 'bold',
    color: theme.colors.textSecondary,
    marginTop: responsiveMargin(16),
  },
  emptyText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: responsiveMargin(8),
    paddingHorizontal: responsivePadding(20),
  },
  clearButton: {
    marginTop: responsiveMargin(16),
  },
});