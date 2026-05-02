import { StyleSheet } from 'react-native';
import theme from '../../../helpers/theme';
import { responsiveMargin, responsivePadding, responsiveWidth, responsiveRadius } from '../../../helpers/responsiveStyles';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    scrollContent: {
        paddingBottom: responsivePadding(40),
    },

    // Premium Banner
    orderBanner: {
        backgroundColor: '#FFFFFF',
        padding: responsivePadding(24),
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    bannerMain: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: responsiveMargin(12),
    },
    idSection: {
        flex: 1,
    },
    orderIdLabel: {
        fontSize: responsiveWidth(10),
        color: '#6B7280',
        fontWeight: '800',
        letterSpacing: 1.2,
        marginBottom: 2,
    },
    orderIdValue: {
        fontSize: responsiveWidth(20),
        fontWeight: '900',
        color: '#111827',
    },
    statusBadgeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        elevation: 2,
    },
    statusBadgeText: {
        color: '#FFFFFF',
        fontSize: responsiveWidth(12),
        fontWeight: '800',
        marginLeft: 6,
        textTransform: 'uppercase',
    },
    dateText: {
        fontSize: responsiveWidth(13),
        color: '#6B7280',
        fontWeight: '500',
    },

    // Minimal Cards
    card: {
        marginHorizontal: responsiveMargin(16),
        marginTop: responsiveMargin(16),
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        elevation: 0, // Flat design for modern look
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F8FAFC',
    },
    sectionTitle: {
        fontSize: responsiveWidth(15),
        fontWeight: '800',
        marginLeft: 10,
        color: '#111827',
        letterSpacing: 0.5,
    },

    // Status Tracker
    statusHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    statusTitle: {
        fontSize: responsiveWidth(14),
        fontWeight: '700',
        color: '#374151',
    },
    estimatedDelivery: {
        fontSize: responsiveWidth(12),
        color: '#059669',
        fontWeight: '700',
    },
    progressBar: {
        height: 6,
        borderRadius: 3,
        marginBottom: 20,
        backgroundColor: '#F3F4F6',
    },
    statusSteps: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    statusStep: {
        alignItems: 'center',
        flex: 1,
    },
    statusDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#E5E7EB',
        marginBottom: 8,
    },
    statusDotActive: {
        backgroundColor: theme.colors.primary,
    },
    statusDotCurrent: {
        transform: [{ scale: 1.4 }],
        borderWidth: 2,
        borderColor: '#FFFFFF',
        elevation: 2,
    },
    statusStepText: {
        fontSize: responsiveWidth(9),
        color: '#9CA3AF',
        textAlign: 'center',
        fontWeight: '600',
    },
    statusStepTextActive: {
        color: theme.colors.primary,
        fontWeight: '800',
    },

    // Product Section
    productContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    productImage: {
        width: 80,
        height: 80,
        borderRadius: 16,
        backgroundColor: '#F9FAFB',
    },
    productDetails: {
        flex: 1,
        marginLeft: 16,
    },
    productName: {
        fontSize: responsiveWidth(17),
        fontWeight: '800',
        color: '#111827',
    },
    variantText: {
        fontSize: responsiveWidth(13),
        color: '#6B7280',
        marginTop: 2,
        fontWeight: '500',
    },
    priceText: {
        fontSize: responsiveWidth(20),
        fontWeight: '900',
        color: theme.colors.primary,
        marginTop: 6,
    },

    // Store Section
    storeContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    storeIconContainer: {
        width: 44,
        height: 44,
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    storeDetails: {
        flex: 1,
        marginLeft: 12,
    },
    storeName: {
        fontSize: responsiveWidth(15),
        fontWeight: '700',
        color: '#111827',
    },
    storeId: {
        fontSize: responsiveWidth(12),
        color: '#6B7280',
    },
    contactSellerButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    contactSellerText: {
        color: '#475569',
        fontWeight: '700',
        fontSize: responsiveWidth(12),
    },

    // Action Buttons
    actionButtons: {
        marginHorizontal: responsiveMargin(16),
        marginTop: responsiveMargin(24),
    },
    downloadButton: {
        backgroundColor: '#111827',
        borderRadius: 16,
        height: 54,
        justifyContent: 'center',
    },
    actionButtonContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 24,
        marginTop: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 5,
    },
    confirmButton: {
        backgroundColor: '#10B981',
        height: 52,
        borderRadius: 14,
        justifyContent: 'center',
    },
    rejectButton: {
        borderColor: '#EF4444',
        borderWidth: 1.5,
        height: 52,
        borderRadius: 14,
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
    },

    // Defects list
    defectSection: {
        marginTop: 8,
    },
    defectCategory: {
        fontSize: responsiveWidth(11),
        fontWeight: '800',
        color: '#6B7280',
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        alignSelf: 'flex-start',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    defectItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 4,
    },
    defectIcon: {
        marginRight: 8,
    },
    defectLabel: {
        fontSize: responsiveWidth(13),
        color: '#4B5563',
        fontWeight: '500',
    },

    // Image Gallery
    imagesScrollView: {
        marginTop: 4,
    },
    deviceImageContainer: {
        marginRight: 12,
    },
    devicePhoto: {
        width: 100,
        height: 100,
        borderRadius: 16,
        backgroundColor: '#F9FAFB',
    },
    deviceImageLabel: {
        fontSize: responsiveWidth(10),
        color: '#9CA3AF',
        fontWeight: '600',
        marginTop: 4,
        textAlign: 'center',
    },

    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    loadingText: {
        marginTop: 12,
        color: '#6B7280',
        fontSize: 14,
        fontWeight: '600',
    },
});
