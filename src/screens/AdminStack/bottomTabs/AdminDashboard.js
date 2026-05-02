import {
  Text, View, ScrollView, TouchableOpacity,
  ActivityIndicator, InteractionManager, RefreshControl, Animated, Dimensions,
} from 'react-native';
import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import theme from '../../../helpers/theme';
import { styles } from '../styles/AdminDashboard.styles';
import CView from '../../../components/common/CView';
import { getAllUsers, getCurrentUser } from '../../../../api/authApi';
import { getOrders } from '../../../../api/orderApi';
import { getLaptopOrders } from '../../../../api/laptopOrderApi';
import { updateStoreId } from '../../../redux/authSlice';

const CACHE_KEY = 'admin_dashboard_cache_v2';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// ─── Animated Stat Card ──────────────────────────────────────────────────────
const StatCard = memo(({ title, value, icon, color, loading, delay = 0 }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    if (!loading) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 400, delay, useNativeDriver: true }),
      ]).start();
    }
  }, [loading]);

  const iconColor = color || theme.colors.primary;

  return (
    <Animated.View style={[styles.statCardWrapper, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.statCard}>
        <View style={[styles.statIconContainer, { backgroundColor: `${iconColor}18` }]}>
          <Icon name={icon} size={22} color={iconColor} />
        </View>
        <View style={styles.statContent}>
          {loading ? (
            <View style={styles.shimmerValue} />
          ) : (
            <Text numberOfLines={1} style={styles.statValue}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </Text>
          )}
          <Text style={styles.statLabel} numberOfLines={1}>{title}</Text>
        </View>
      </View>
    </Animated.View>
  );
});

// ─── Mini Sparkline Bar (pure visual) ────────────────────────────────────────
const MiniBar = memo(({ value, max, color }) => {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <View style={styles.miniBarTrack}>
      <View style={[styles.miniBarFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
});

// ─── Device Breakdown Row ─────────────────────────────────────────────────────
const DeviceRow = memo(({ icon, label, count, total, color, loading }) => (
  <View style={styles.deviceRow}>
    <View style={[styles.deviceIconBg, { backgroundColor: `${color}15` }]}>
      <Icon name={icon} size={18} color={color} />
    </View>
    <View style={styles.deviceInfo}>
      <View style={styles.deviceLabelRow}>
        <Text style={styles.deviceLabel}>{label}</Text>
        {loading ? (
          <View style={styles.shimmerSmall} />
        ) : (
          <Text style={[styles.deviceCount, { color }]}>{count.toLocaleString()}</Text>
        )}
      </View>
      <MiniBar value={count} max={total} color={color} />
    </View>
  </View>
));

// ─── Recent Order Item ────────────────────────────────────────────────────────
const STATUS_MAP = {
  pending: { bg: '#FFF3E0', text: '#E65100', dot: '#FF9800' },
  completed: { bg: '#E8F5E9', text: '#2E7D32', dot: '#4CAF50' },
  delivered: { bg: '#E8F5E9', text: '#2E7D32', dot: '#4CAF50' },
  cancelled: { bg: '#FFEBEE', text: '#C62828', dot: '#F44336' },
};

const RecentOrderItem = memo(({ order, navigation, index }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, delay: index * 60, useNativeDriver: true }).start();
  }, []);

  const statusKey = order.status?.toLowerCase();
  const statusStyle = STATUS_MAP[statusKey] || { bg: '#F5F5F5', text: '#616161', dot: '#9E9E9E' };
  const iconName = order.type === 'laptop' ? 'laptop-mac' : order.type === 'tablet' ? 'tablet-mac' : 'smartphone';
  const price = (order.pricing?.finalPrice || order.finalAmount || 0).toLocaleString();

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <TouchableOpacity
        style={styles.recentOrderItem}
        onPress={() => navigation.navigate('Orders')}
        activeOpacity={0.7}
      >
        <View style={styles.orderIconContainer}>
          <Icon name={iconName} size={20} color={theme.colors.primary} />
        </View>
        <View style={styles.orderMainInfo}>
          <Text style={styles.orderTitle} numberOfLines={1}>
            {order.productName || order.product?.name || 'Order'}
          </Text>
          <Text style={styles.orderMeta}>
            {order.type?.charAt(0).toUpperCase() + order.type?.slice(1)} · ₹{price}
          </Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: statusStyle.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: statusStyle.dot }]} />
          <Text style={[styles.statusText, { color: statusStyle.text }]}>
            {order.status || 'N/A'}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ─── Quick Action Button ──────────────────────────────────────────────────────
const QuickAction = memo(({ icon, label, color, bg, onPress }) => (
  <TouchableOpacity style={styles.quickActionBtn} onPress={onPress} activeOpacity={0.75}>
    <View style={[styles.quickActionIcon, { backgroundColor: bg }]}>
      <Icon name={icon} size={22} color={color} />
    </View>
    <Text style={styles.quickActionText}>{label}</Text>
  </TouchableOpacity>
));

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = memo(({ title, action, onAction }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {action && (
      <TouchableOpacity onPress={onAction} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Text style={styles.seeAllText}>{action}</Text>
      </TouchableOpacity>
    )}
  </View>
));

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { role, storeId } = useSelector(s => s.auth);
  const { notificationCount } = useSelector(s => s.badges);
  const isSubadmin = role === 'subadmin';

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [statistics, setStatistics] = useState({
    totalOrders: 0, pendingOrders: 0, completedOrders: 0, cancelledOrders: 0,
    totalRevenue: 0, todayRevenue: 0, activeUsers: 0, newUsersToday: 0,
    mobileOrders: 0, tabletOrders: 0, laptopOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);

  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  // Fetch storeId once for subadmin
  useEffect(() => {
    if (isSubadmin && !storeId) {
      getCurrentUser()
        .then(({ user }) => { if (user?.storeId) dispatch(updateStoreId(user.storeId)); })
        .catch(err => console.error('StoreID:', err));
    }
  }, [isSubadmin, storeId, dispatch]);

  const processOrders = useCallback((mobile, tablet, laptop, users, today) => {
    const allOrders = [
      ...mobile.map(o => ({ ...o, type: 'mobile' })),
      ...tablet.map(o => ({ ...o, type: 'tablet' })),
      ...laptop.map(o => ({ ...o, type: 'laptop' })),
    ];

    const filteredOrders = isSubadmin && storeId
      ? allOrders.filter(o => o.storeId?.startsWith(storeId.substring(0, 6)))
      : allOrders;

    const stats = filteredOrders.reduce((acc, order) => {
      const orderDate = new Date(order.createdAt || order.timestamp);
      const revenue = order.pricing?.finalPrice || order.finalAmount || 0;
      const status = order.status?.toLowerCase();

      if (status === 'pending') acc.pendingOrders++;
      else if (status === 'completed' || status === 'delivered') acc.completedOrders++;
      else if (status === 'cancelled') acc.cancelledOrders++;

      // Pre-calculate timestamp for sorting efficiency
      order._ts = new Date(order.createdAt || order.timestamp).getTime();

      if (!isSubadmin) {
        acc.totalRevenue += revenue;
        if (orderDate >= today) acc.todayRevenue += revenue;
      }
      return acc;
    }, { pendingOrders: 0, completedOrders: 0, cancelledOrders: 0, totalRevenue: 0, todayRevenue: 0 });

    return {
      newStats: {
        ...stats,
        totalOrders: filteredOrders.length,
        activeUsers: isSubadmin ? 0 : (users?.length || 0),
        newUsersToday: isSubadmin ? 0 : (users?.filter(u => {
          const uDate = new Date(u.createdAt).getTime();
          return uDate >= today.getTime();
        }).length || 0),
        mobileOrders: mobile.length,
        tabletOrders: tablet.length,
        laptopOrders: laptop.length,
      },
      sortedOrders: [...filteredOrders]
        .sort((a, b) => (b._ts || 0) - (a._ts || 0))
        .slice(0, 6),
    };
  }, [isSubadmin, storeId]);

  const fetchDashboardData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setRefreshing(true);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const promises = [getOrders(), getOrders('tablet'), getLaptopOrders()];
      if (!isSubadmin) promises.unshift(getAllUsers());

      const results = await Promise.all(promises);
      const users = isSubadmin ? [] : results[0];
      const [mobile, tablet, laptop] = isSubadmin ? results : results.slice(1);

      const { newStats, sortedOrders } = processOrders(mobile, tablet, laptop, users, today);

      setStatistics(newStats);
      setRecentOrders(sortedOrders);
      setLastUpdated(new Date());

      AsyncStorage.setItem(CACHE_KEY, JSON.stringify({
        stats: newStats, orders: sortedOrders, timestamp: Date.now(),
      }));
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isSubadmin, storeId, processOrders]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        if (raw && active) {
          const { stats, orders, timestamp } = JSON.parse(raw);
          setStatistics(stats);
          setRecentOrders(orders);
          setLoading(false);
          // Only background refresh if cache is stale
          const stale = Date.now() - (timestamp || 0) > CACHE_TTL_MS;
          if (stale) {
            InteractionManager.runAfterInteractions(() => { if (active) fetchDashboardData(true); });
          }
          return;
        }
      } catch (_) { }
      InteractionManager.runAfterInteractions(() => { if (active) fetchDashboardData(false); });
    })();
    return () => { active = false; };
  }, [fetchDashboardData]);

  const deviceTotal = statistics.mobileOrders + statistics.tabletOrders + statistics.laptopOrders;
  const fulfillmentRate = statistics.totalOrders > 0
    ? Math.round((statistics.completedOrders / statistics.totalOrders) * 100)
    : 0;

  return (
    <CView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchDashboardData(false)}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <Animated.View style={[styles.header, { opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) }] }]}>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>
              {isSubadmin ? 'Store Panel' : 'Admin Hub'}
            </Text>
            <Text style={styles.headerSubtitle}>
              {lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : isSubadmin ? 'Store Overview' : 'Business Intelligence'}
            </Text>
          </View>
          {!isSubadmin && (
            <TouchableOpacity
              style={styles.notificationBtn}
              onPress={() => navigation.navigate('AdminNotification')}
              activeOpacity={0.7}
            >
              <Icon name="notifications-none" size={24} color={theme.colors.text} />
              {notificationCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.badgeText}>
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* ── Revenue Card (Admin only) ───────────────────────────────────── */}
        {!isSubadmin && (
          <View style={styles.revenueSection}>
            <LinearGradient
              colors={['#1565C0', '#0D47A1', '#0A2E6E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.revenueCard}
            >
              {/* Decorative circles */}
              <View style={styles.revenueDecorCircle1} />
              <View style={styles.revenueDecorCircle2} />

              <View style={styles.revenueHeader}>
                <View>
                  <Text style={styles.revenueLabel}>Total Revenue</Text>
                  {loading ? (
                    <View style={styles.shimmerRevenue} />
                  ) : (
                    <Text style={styles.revenueValue}>
                      ₹{statistics.totalRevenue.toLocaleString()}
                    </Text>
                  )}
                </View>
                <View style={styles.revenueBadge}>
                  <Icon name="trending-up" size={18} color="#4FC3F7" />
                  <Text style={styles.revenueBadgeText}>+12.4%</Text>
                </View>
              </View>

              <View style={styles.revenueSubContainer}>
                <View style={styles.revenueSubItem}>
                  <Text style={styles.revenueSubLabel}>Today</Text>
                  {loading ? (
                    <View style={styles.shimmerSmall} />
                  ) : (
                    <Text style={styles.revenueSubValue}>₹{statistics.todayRevenue.toLocaleString()}</Text>
                  )}
                </View>
                <View style={styles.revenueDivider} />
                <View style={styles.revenueSubItem}>
                  <Text style={styles.revenueSubLabel}>Fulfillment</Text>
                  <Text style={[styles.revenueSubValue, { color: '#69F0AE' }]}>{fulfillmentRate}%</Text>
                </View>
                <View style={styles.revenueDivider} />
                <View style={styles.revenueSubItem}>
                  <Text style={styles.revenueSubLabel}>Pending</Text>
                  {loading ? (
                    <View style={styles.shimmerSmall} />
                  ) : (
                    <Text style={[styles.revenueSubValue, { color: '#FFD54F' }]}>{statistics.pendingOrders}</Text>
                  )}
                </View>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* ── Orders Overview ─────────────────────────────────────────────── */}
        <View style={styles.section}>
          <SectionHeader title="Orders Overview" action="View All" onAction={() => navigation.navigate('Orders')} />
          <View style={styles.statsGrid}>
            <StatCard title="Total" value={statistics.totalOrders} icon="receipt-long" color={theme.colors.primary} loading={loading && !refreshing} delay={0} />
            <StatCard title="Pending" value={statistics.pendingOrders} icon="schedule" color="#F57C00" loading={loading && !refreshing} delay={60} />
            <StatCard title="Completed" value={statistics.completedOrders} icon="check-circle" color="#2E7D32" loading={loading && !refreshing} delay={120} />
            <StatCard title="Cancelled" value={statistics.cancelledOrders} icon="cancel" color="#C62828" loading={loading && !refreshing} delay={180} />
          </View>
        </View>

        {/* ── Device Breakdown ────────────────────────────────────────────── */}
        <View style={styles.section}>
          <SectionHeader title="Device Breakdown" />
          <View style={styles.deviceCard}>
            <DeviceRow icon="smartphone" label="Mobiles" count={statistics.mobileOrders} total={deviceTotal} color="#0288D1" loading={loading} />
            <DeviceRow icon="tablet-mac" label="Tablets" count={statistics.tabletOrders} total={deviceTotal} color="#00897B" loading={loading} />
            <DeviceRow icon="laptop-mac" label="Laptops" count={statistics.laptopOrders} total={deviceTotal} color="#5E35B1" loading={loading} />
          </View>
        </View>

        {/* ── Users (Admin only) ──────────────────────────────────────────── */}
        {!isSubadmin && (
          <View style={styles.section}>
            <SectionHeader title="Community" action="Manage" onAction={() => navigation.navigate('UserManagement')} />
            <View style={styles.statsGrid}>
              <StatCard title="Total Users" value={statistics.activeUsers} icon="groups" color="#6A1B9A" loading={loading && !refreshing} delay={0} />
              <StatCard title="New Today" value={statistics.newUsersToday} icon="person-add-alt" color="#AD1457" loading={loading && !refreshing} delay={60} />
            </View>
          </View>
        )}

        {/* ── Recent Activity ─────────────────────────────────────────────── */}
        <View style={styles.section}>
          <SectionHeader title="Recent Activity" action="See All" onAction={() => navigation.navigate('Orders')} />
          <View style={styles.recentOrdersList}>
            {loading && !refreshing ? (
              <>
                {[0, 1, 2].map(i => <View key={i} style={styles.shimmerOrderItem} />)}
              </>
            ) : recentOrders.length > 0 ? (
              recentOrders.map((order, index) => (
                <RecentOrderItem key={order.id || index} order={order} navigation={navigation} index={index} />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Icon name="inbox" size={40} color={theme.colors.textSecondary} />
                <Text style={styles.emptyStateText}>No activity yet</Text>
              </View>
            )}
          </View>
        </View>

        {/* ── Quick Actions (Admin only) ──────────────────────────────────── */}
        {!isSubadmin && (
          <View style={styles.section}>
            <SectionHeader title="Quick Actions" />
            <View style={styles.quickActionsGrid}>
              <QuickAction icon="add-box" label="Add Product" color="#1565C0" bg="#E3F2FD" onPress={() => navigation.navigate('AddProduct')} />
              <QuickAction icon="receipt-long" label="Orders" color="#6A1B9A" bg="#F3E5F5" onPress={() => navigation.navigate('Orders')} />
              <QuickAction icon="manage-accounts" label="Users" color="#2E7D32" bg="#E8F5E9" onPress={() => navigation.navigate('UserManagement')} />
              <QuickAction icon="bar-chart" label="Reports" color="#E65100" bg="#FFF3E0" onPress={() => navigation.navigate('Reports')} />
            </View>
          </View>
        )}
      </ScrollView>
    </CView>
  );
};

export default AdminDashboard;