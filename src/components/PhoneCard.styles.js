import { StyleSheet, Dimensions } from "react-native";
import theme from "../helpers/theme";
import { responsiveHeight, responsiveMargin, responsivePadding, responsiveRadius, responsiveWidth } from "../helpers/responsiveStyles";

const { width: screenWidth } = Dimensions.get('window');

export const styles = StyleSheet.create({
    card: {
        width: '48%',
        backgroundColor: theme.colors.surface,
        borderRadius: responsiveRadius(8),
        marginHorizontal: '1%',
        marginBottom: responsiveMargin(12),
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        overflow: 'hidden',
        borderWidth: 0.5,
        borderColor: 'rgba(0,0,0,0.08)',
    },
    horizontalCard: {
        width: Math.min(screenWidth * 0.4, 160), // Responsive width with max limit
        minWidth: 140,
        maxWidth: 180,
        height: responsiveHeight(260), // Fixed height for horizontal cards
    },
    verticalCard: {
        width: Math.min(screenWidth * 0.45, 170),
        minWidth: 150,
        maxWidth: 180,
    },
    imageContainer: {
        aspectRatio: 1,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(0,0,0,0.04)',
        padding: responsivePadding(8),
        minHeight: responsiveHeight(120),
    },
    horizontalImageContainer: {
        aspectRatio: 1.2,
        minHeight: responsiveHeight(100),
        maxHeight: responsiveHeight(140), // Limit image height for horizontal cards
    },
    verticalImageContainer: {
        aspectRatio: 1,
        minHeight: responsiveHeight(120),
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
        alignSelf: 'center'
    },
    horizontalImage: {
        width: '100%',
        height: '100%',
    },
    verticalImage: {
        width: '100%',
        height: '100%',
    },
    noImageContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: responsivePadding(16),
        minHeight: responsiveHeight(80),
    },
    noImageText: {
        color: theme.colors.textSecondary,
        fontSize: responsiveWidth(10),
        marginTop: responsiveMargin(4),
        textAlign: 'center',
    },
    infoContainer: {
        padding: responsivePadding(8),
        flex: 1,
        justifyContent: 'space-between',
    },
    brand: {
        fontSize: responsiveWidth(10),
        color: theme.colors.primary,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
        marginBottom: responsiveMargin(2),
    },
    name: {
        fontSize: responsiveWidth(12),
        fontWeight: '600',
        color: '#2c2c2c',
        marginBottom: responsiveMargin(4),
        lineHeight: responsiveHeight(16),
        flexShrink: 1,
    },
    priceContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: responsiveMargin(4),
        flexWrap: 'wrap',
    },
    price: {
        fontSize: responsiveWidth(13),
        color: '#2c2c2c',
        fontWeight: '700',
        flexShrink: 1,
    },
    strikePrice: {
        fontSize: responsiveWidth(10),
        color: '#757575',
        textDecorationLine: 'line-through',
        marginRight: responsiveMargin(2),
    },
    discountBadge: {
        backgroundColor: '#FB641B',
        borderRadius: responsiveRadius(2),
        paddingHorizontal: responsivePadding(3),
        paddingVertical: responsivePadding(1),
        marginRight: responsiveMargin(2),
    },
    discountBadgeText: {
        color: '#fff',
        fontSize: responsiveWidth(8),
        fontWeight: '700',
    },
    heartButton: {
        padding: responsivePadding(6),
        borderRadius: responsiveRadius(16),
        backgroundColor: 'rgba(0,0,0,0.05)',
        marginLeft: responsiveMargin(4),
    },
    heartButtonActive: {
        backgroundColor: 'rgba(244,67,54,0.1)',
    },
    deleteButton: {
        padding: responsivePadding(4),
        backgroundColor: 'rgba(244,67,54,0.1)',
        borderRadius: responsiveRadius(12),
    },
    badgesContainer: {
        position: 'absolute',
        top: responsiveMargin(4),
        left: responsiveMargin(4),
        right: responsiveMargin(4),
        flexDirection: 'row',
        justifyContent: 'space-between',
        zIndex: 1,
    },
    badge: {
        paddingHorizontal: responsivePadding(4),
        paddingVertical: responsivePadding(2),
        borderRadius: responsiveRadius(2),
        maxWidth: '45%',
    },
    todaysDealBadge: {
        backgroundColor: '#2874F0',
    },
    bestSellerBadge: {
        backgroundColor: '#388E3C',
    },
    badgeText: {
        color: '#fff',
        fontSize: responsiveWidth(8),
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    outOfStockBadge: {
        backgroundColor: theme.colors.error,
        paddingHorizontal: responsivePadding(6),
        paddingVertical: responsivePadding(3),
        borderRadius: responsiveRadius(4),
    },
    outOfStockText: {
        color: theme.colors.surface,
        fontSize: responsiveWidth(9),
        fontWeight: 'bold',
    },
    metaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: responsiveMargin(2),
    },
    tagText: {
        color: '#388E3C',
        fontSize: responsiveWidth(9),
        fontWeight: '600',
    },
    stockText: {
        color: '#757575',
        fontSize: responsiveWidth(9),
        marginTop: responsiveMargin(2),
    },
    newBadge: {
        backgroundColor: '#388E3C',
    },
    usedBadge: {
        backgroundColor: '#FF9F00',
    },
    refurbishedBadge: {
        backgroundColor: '#2874F0',
    },
    specContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: responsiveMargin(2),
        flexWrap: 'wrap',
    },
    specText: {
        fontSize: responsiveWidth(10),
        color: '#666',
        fontWeight: '500',
        marginRight: responsiveMargin(4),
    },
    originalPriceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: responsiveMargin(1),
        flexWrap: 'wrap',
    },
});