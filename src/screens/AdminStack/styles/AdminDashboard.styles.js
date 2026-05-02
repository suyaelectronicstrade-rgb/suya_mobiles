import { StyleSheet } from 'react-native';
import {
    responsiveWidth,
    responsivePadding,
    responsiveMargin,
    responsiveRadius,
} from '../../../helpers/responsiveStyles';
import theme from '../../../helpers/theme';

export const styles = StyleSheet.create({
    // ─── Layout ────────────────────────────────────────────────────────────────
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: responsivePadding(16),
        paddingBottom: responsivePadding(48),
    },

    // ─── Header ────────────────────────────────────────────────────────────────
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: responsiveMargin(20),
        paddingTop: responsivePadding(8),
        paddingHorizontal: responsivePadding(4),
    },
    headerInfo: {
        flex: 1,
    },
    headerTitle: {
        fontSize: responsiveWidth(26),
        fontWeight: '800',
        color: theme.colors.primary,
        letterSpacing: -0.6,
    },
    headerSubtitle: {
        fontSize: responsiveWidth(13),
        color: theme.colors.textSecondary,
        marginTop: responsiveMargin(3),
        fontWeight: '500',
    },
    notificationBtn: {
        width: responsiveWidth(44),
        height: responsiveWidth(44),
        backgroundColor: theme.colors.surface,
        borderRadius: responsiveRadius(14),
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.medium,
        borderWidth: 1,
        borderColor: theme.colors.card?.border || '#E0E0E0',
    },
    notificationBadge: {
        position: 'absolute',
        top: -3,
        right: -3,
        minWidth: responsiveWidth(18),
        height: responsiveWidth(18),
        borderRadius: responsiveWidth(9),
        backgroundColor: theme.colors.error,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.colors.background,
        zIndex: 1,
    },
    badgeText: {
        color: 'white',
        fontSize: responsiveWidth(9),
        fontWeight: '900',
    },

    // ─── Section ───────────────────────────────────────────────────────────────
    section: {
        marginBottom: responsiveMargin(28),
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: responsiveMargin(12),
        paddingHorizontal: responsivePadding(2),
    },
    sectionTitle: {
        fontSize: responsiveWidth(17),
        fontWeight: '700',
        color: theme.colors.text,
        letterSpacing: -0.3,
    },
    seeAllText: {
        fontSize: responsiveWidth(13),
        color: theme.colors.primary,
        fontWeight: '600',
    },

    // ─── Revenue Card ──────────────────────────────────────────────────────────
    revenueSection: {
        marginBottom: responsiveMargin(28),
    },
    revenueCard: {
        borderRadius: responsiveRadius(24),
        padding: responsivePadding(20),
        overflow: 'hidden',
        ...theme.shadows.medium,
        position: 'relative',
    },
    revenueDecorCircle1: {
        position: 'absolute',
        width: responsiveWidth(160),
        height: responsiveWidth(160),
        borderRadius: responsiveWidth(80),
        backgroundColor: 'rgba(255,255,255,0.04)',
        top: -responsiveWidth(60),
        right: -responsiveWidth(40),
    },
    revenueDecorCircle2: {
        position: 'absolute',
        width: responsiveWidth(100),
        height: responsiveWidth(100),
        borderRadius: responsiveWidth(50),
        backgroundColor: 'rgba(255,255,255,0.03)',
        bottom: -responsiveWidth(30),
        left: responsiveWidth(20),
    },
    revenueHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: responsiveMargin(4),
    },
    revenueLabel: {
        color: 'rgba(255,255,255,0.65)',
        fontSize: responsiveWidth(12),
        fontWeight: '600',
        letterSpacing: 0.4,
        textTransform: 'uppercase',
        marginBottom: responsiveMargin(6),
    },
    revenueValue: {
        color: 'white',
        fontSize: responsiveWidth(30),
        fontWeight: '800',
        letterSpacing: -1,
    },
    revenueBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(79,195,247,0.18)',
        paddingHorizontal: responsivePadding(10),
        paddingVertical: responsivePadding(6),
        borderRadius: responsiveRadius(20),
        marginTop: responsiveMargin(4),
    },
    revenueBadgeText: {
        color: '#4FC3F7',
        fontSize: responsiveWidth(12),
        fontWeight: '700',
    },
    revenueSubContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: responsiveMargin(20),
        paddingTop: responsiveMargin(16),
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
    },
    revenueSubItem: {
        flex: 1,
        alignItems: 'center',
    },
    revenueDivider: {
        width: 1,
        height: responsiveWidth(32),
        backgroundColor: 'rgba(255,255,255,0.12)',
    },
    revenueSubLabel: {
        color: 'rgba(255,255,255,0.55)',
        fontSize: responsiveWidth(11),
        fontWeight: '500',
        marginBottom: responsiveMargin(4),
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    revenueSubValue: {
        color: 'white',
        fontSize: responsiveWidth(16),
        fontWeight: '700',
    },

    // ─── Stats Grid ────────────────────────────────────────────────────────────
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: responsiveMargin(-5),
    },
    statCardWrapper: {
        width: '50%',
        padding: responsivePadding(5),
    },
    statCard: {
        backgroundColor: theme.colors.surface,
        borderRadius: responsiveRadius(20),
        padding: responsivePadding(16),
        minHeight: responsiveWidth(118),
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: theme.colors.card?.border || '#E8E8E8',
        ...theme.shadows.light,
    },
    statIconContainer: {
        width: responsiveWidth(38),
        height: responsiveWidth(38),
        borderRadius: responsiveRadius(11),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: responsiveMargin(10),
    },
    statContent: {
        marginTop: 'auto',
    },
    statValue: {
        fontSize: responsiveWidth(22),
        fontWeight: '800',
        color: theme.colors.text,
        letterSpacing: -0.5,
    },
    statLabel: {
        fontSize: responsiveWidth(12),
        color: theme.colors.textSecondary,
        fontWeight: '600',
        marginTop: responsiveMargin(2),
    },

    // ─── Device Breakdown ──────────────────────────────────────────────────────
    deviceCard: {
        backgroundColor: theme.colors.surface,
        borderRadius: responsiveRadius(20),
        padding: responsivePadding(16),
        borderWidth: 1,
        borderColor: theme.colors.card?.border || '#E8E8E8',
        ...theme.shadows.light,
        gap: responsiveMargin(14),
    },
    deviceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: responsiveMargin(12),
    },
    deviceIconBg: {
        width: responsiveWidth(38),
        height: responsiveWidth(38),
        borderRadius: responsiveRadius(10),
        justifyContent: 'center',
        alignItems: 'center',
    },
    deviceInfo: {
        flex: 1,
    },
    deviceLabelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: responsiveMargin(6),
    },
    deviceLabel: {
        fontSize: responsiveWidth(14),
        fontWeight: '600',
        color: theme.colors.text,
    },
    deviceCount: {
        fontSize: responsiveWidth(14),
        fontWeight: '800',
    },
    miniBarTrack: {
        height: responsiveWidth(5),
        backgroundColor: theme.colors.background,
        borderRadius: responsiveRadius(4),
        overflow: 'hidden',
    },
    miniBarFill: {
        height: '100%',
        borderRadius: responsiveRadius(4),
    },

    // ─── Recent Orders ─────────────────────────────────────────────────────────
    recentOrdersList: {
        backgroundColor: theme.colors.surface,
        borderRadius: responsiveRadius(20),
        padding: responsivePadding(8),
        borderWidth: 1,
        borderColor: theme.colors.card?.border || '#E8E8E8',
        ...theme.shadows.light,
    },
    recentOrderItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: responsivePadding(10),
        borderRadius: responsiveRadius(14),
        marginBottom: responsiveMargin(2),
    },
    orderIconContainer: {
        width: responsiveWidth(42),
        height: responsiveWidth(42),
        borderRadius: responsiveRadius(12),
        backgroundColor: `${theme.colors.primary}10`,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: responsiveMargin(10),
    },
    orderMainInfo: {
        flex: 1,
    },
    orderTitle: {
        fontSize: responsiveWidth(14),
        fontWeight: '700',
        color: theme.colors.text,
        marginBottom: responsiveMargin(2),
    },
    orderMeta: {
        fontSize: responsiveWidth(12),
        fontWeight: '500',
        color: theme.colors.textSecondary,
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: responsivePadding(9),
        paddingVertical: responsivePadding(5),
        borderRadius: responsiveRadius(20),
    },
    statusDot: {
        width: responsiveWidth(6),
        height: responsiveWidth(6),
        borderRadius: responsiveWidth(3),
    },
    statusText: {
        fontSize: responsiveWidth(11),
        fontWeight: '700',
        textTransform: 'capitalize',
    },

    // ─── Quick Actions ─────────────────────────────────────────────────────────
    quickActionsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: responsiveMargin(8),
    },
    quickActionBtn: {
        flex: 1,
        backgroundColor: theme.colors.surface,
        padding: responsivePadding(14),
        borderRadius: responsiveRadius(18),
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: theme.colors.card?.border || '#E8E8E8',
        ...theme.shadows.light,
        minHeight: responsiveWidth(88),
    },
    quickActionIcon: {
        width: responsiveWidth(40),
        height: responsiveWidth(40),
        borderRadius: responsiveRadius(11),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: responsiveMargin(8),
    },
    quickActionText: {
        fontSize: responsiveWidth(11),
        fontWeight: '700',
        color: theme.colors.text,
        textAlign: 'center',
    },

    // ─── Empty / Shimmer States ─────────────────────────────────────────────────
    emptyState: {
        paddingVertical: responsivePadding(36),
        alignItems: 'center',
        gap: responsiveMargin(10),
    },
    emptyStateText: {
        fontSize: responsiveWidth(14),
        color: theme.colors.textSecondary,
        fontWeight: '500',
    },
    shimmerValue: {
        height: responsiveWidth(22),
        width: responsiveWidth(60),
        borderRadius: responsiveRadius(6),
        backgroundColor: theme.colors.background,
        marginBottom: responsiveMargin(4),
    },
    shimmerSmall: {
        height: responsiveWidth(14),
        width: responsiveWidth(48),
        borderRadius: responsiveRadius(4),
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    shimmerRevenue: {
        height: responsiveWidth(30),
        width: responsiveWidth(120),
        borderRadius: responsiveRadius(6),
        backgroundColor: 'rgba(255,255,255,0.15)',
        marginTop: responsiveMargin(4),
    },
    shimmerOrderItem: {
        height: responsiveWidth(58),
        borderRadius: responsiveRadius(14),
        backgroundColor: theme.colors.background,
        marginBottom: responsiveMargin(6),
        marginHorizontal: responsiveMargin(4),
    },
});