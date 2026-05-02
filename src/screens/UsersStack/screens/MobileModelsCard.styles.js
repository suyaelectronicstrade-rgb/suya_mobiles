import { StyleSheet, Dimensions } from 'react-native';
import { responsiveHeight, responsiveWidth } from '../../../helpers/responsiveStyles';
import theme from '../../../helpers/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHIP_MARGIN = 4;
const CHIP_WIDTH = (SCREEN_WIDTH - 32) / 2; // Simplified width calculation
const CARD_SIZE = (SCREEN_WIDTH - 32) / 3; // Adjusted for consistent sizing

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 20,
    paddingTop: 10
  },
  imagePlaceholder: {
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  headerText: {
    fontSize: responsiveWidth(18),
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  searchBar: {
    marginHorizontal: 16,
    marginVertical: 8,
    height: 40,
    elevation: 2,
    backgroundColor: '#fff',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 10,
  },
  searchInput: {
    paddingVertical: 0,
    minHeight: 36,
    fontSize: responsiveWidth(14),
  },
  seriesScroll: {
    marginBottom: 0,
    marginTop: 0,
  },
  seriesChipsOuterContainer: {
    width: '100%',
    paddingVertical: 4,
  },
  seriesScrollContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  chip: {
    height: 38,
    minWidth: 80,
    marginHorizontal: 4,
    backgroundColor: '#F7F8FA',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  chipDefault: {
    width: 'auto',
  },
  selectedChipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
    width: 'auto',
  },
  chipContentContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 150,
  },
  chipText: {
    color: '#4A4A4A',
    fontWeight: '400',
    fontSize: 13,
    textAlign: 'center',
    includeFontPadding: false,
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
    textAlign: 'center',
    includeFontPadding: false,
  },
  columnWrapper: {
    justifyContent: 'space-evenly',
    paddingHorizontal: 8,
    marginBottom: theme.spacing.md,
  },
  card: {
    width: CARD_SIZE,
    height: responsiveHeight(170),
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.sm,
    borderRightWidth: 1,
    borderRightColor: '#f0f0f0',
  },
  lastCard: {
    borderRightWidth: 0,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  image: {
    width: '80%',
    height: responsiveHeight(100),
    resizeMode: 'contain',
    marginTop: theme.spacing.xs,
    backgroundColor: '#ffffff', // Add placeholder color
  },
  modelText: {
    fontSize: responsiveWidth(12),
    fontWeight: '500',
    color: theme.colors.text,
    textAlign: 'center',
    width: '100%',
    marginTop: theme.spacing.xs,
  },
  basePriceText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.accent,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: theme.spacing.xs,
  },
  skeletonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    marginTop: 5,
  },
  skeletonCard: {
    width: CARD_SIZE,
    height: responsiveHeight(160),
    backgroundColor: '#f9f9f9',
    borderRadius: theme.card.borderRadius,
    margin: theme.spacing.xs,
    alignItems: 'center',
    padding: theme.spacing.xs,
  },
  skeletonImage: {
    width: '80%',
    height: responsiveHeight(100),
    backgroundColor: '#f3f3f3',
    borderRadius: 8,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  skeletonLineShort: {
    width: '60%',
    height: 12,
    backgroundColor: '#f3f3f3',
    borderRadius: 6,
    marginTop: 8,
  },
  skeletonLineLong: {
    width: '80%',
    height: 12,
    backgroundColor: '#f3f3f3',
    borderRadius: 6,
    marginTop: 8,
  },
  paginationLoader: {
    padding: 20,
    alignItems: 'center'
  },
  listWrapper: {
    flex: 1,
  },
  rowContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    overflow: 'hidden',
    margin: 16,
    width: SCREEN_WIDTH - 32, // Fixed width for container
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    width: '100%',
  },
  emptyCard: {
    width: CARD_SIZE,
    height: responsiveHeight(170),
  },
  shimmerContainer: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  shimmerGradient: {
    width: '100%',
    height: '100%',
  },
});
