import { StyleSheet, Text, TouchableOpacity, View, FlatList, RefreshControl, Alert } from 'react-native'
import React, { useState, useEffect } from 'react'
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'
import theme from '../../../helpers/theme'
import { useNavigation } from '@react-navigation/native';
import { responsiveMargin, responsivePadding, responsiveWidth } from '../../../helpers/responsiveStyles'
import { getNotifications, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification, subscribeToNotifications } from '../../../../api/notificationApi';
import { format } from 'date-fns';
import auth from '@react-native-firebase/auth';
import TestNotification from '../../../components/TestNotification';

const Notification = () => {

  const navigation = useNavigation();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unsubscribe, setUnsubscribe] = useState(null);
  const [activeTab, setActiveTab] = useState('unread'); // 'unread' or 'read'

  useEffect(() => {
    let unsubscribeNotifications = null;
    let unsubscribeAuth = null;

    const setup = async () => {
      await loadNotifications();
      unsubscribeNotifications = setupRealtimeUpdates();
      unsubscribeAuth = auth().onAuthStateChanged(user => {
        if (!user && unsubscribeNotifications) {
          unsubscribeNotifications();
          unsubscribeNotifications = null;
        }
      });
    };

    setup();

    return () => {
      if (unsubscribeNotifications) unsubscribeNotifications();
      if (unsubscribeAuth) unsubscribeAuth();
    };
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await getNotifications(50, 'user');
      setNotifications(data);
    } catch (error) {
      console.error('Error loading notifications:', error);
      Alert.alert('Error', 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeUpdates = () => {
    const unsubscribeFn = subscribeToNotifications(
      (updatedNotifications) => {
        setNotifications(updatedNotifications);
      },
      (error) => {
        console.error('Notification subscription error:', error);
      },
      'user'
    );
    setUnsubscribe(() => unsubscribeFn);
    return unsubscribeFn; // Return the unsubscribe function
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const handleNotificationPress = async (notification) => {
    try {
      // Mark as read if not already read
      if (!notification.isRead) {
        await markNotificationAsRead(notification.id);
        setNotifications((prev) => prev.map(n => n.id === notification.id ? { ...n, isRead: true } : n));
      }
      // Handle navigation based on notification type
      if (notification.data?.type === 'new_order' && notification.data?.orderId) {
        navigation.navigate('OrderDetails', { orderId: notification.data.orderId });
      }
    } catch (error) {
      console.error('Error handling notification press:', error);
    }
  };

  // Tabs logic
  const unreadNotifications = notifications.filter(n => !n.isRead);
  const readNotifications = notifications.filter(n => n.isRead);

  const renderTabs = () => (
    <View style={styles.tabsRow}>
      <TouchableOpacity
        style={[styles.tabButton, activeTab === 'unread' && styles.activeTabButton]}
        onPress={() => setActiveTab('unread')}
      >
        <Text style={[styles.tabText, activeTab === 'unread' && styles.activeTabText]}>Unread ({unreadNotifications.length})</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tabButton, activeTab === 'read' && styles.activeTabButton]}
        onPress={() => setActiveTab('read')}
      >
        <Text style={[styles.tabText, activeTab === 'read' && styles.activeTabText]}>Read ({readNotifications.length})</Text>
      </TouchableOpacity>
    </View>
  );

  const renderList = () => {
    const data = activeTab === 'unread' ? unreadNotifications : readNotifications;
    if (data.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <View style={styles.emptyState}>
            <Icon name={activeTab === 'unread' ? 'bell-off-outline' : 'bell-outline'} size={64} color={theme.colors.gray} />
            <Text style={styles.emptyTitle}>{activeTab === 'unread' ? 'No unread notifications' : 'No read notifications'}</Text>
            <Text style={styles.emptySubtitle}>{activeTab === 'unread' ? "You're all caught up!" : 'No notifications in this tab.'}</Text>
          </View>
        </View>
      );
    }
    return (
      <FlatList
        data={data}
        renderItem={renderNotificationItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.notificationList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    );
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();
      Alert.alert('Success', 'All notifications marked as read');
    } catch (error) {
      console.error('Error marking all as read:', error);
      Alert.alert('Error', 'Failed to mark notifications as read');
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    Alert.alert(
      'Delete Notification',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNotification(notificationId);
              setNotifications(prev => prev.filter(n => n.id !== notificationId));
            } catch (error) {
              console.error('Error deleting notification:', error);
              Alert.alert('Error', 'Failed to delete notification');
            }
          }
        }
      ]
    );
  };

  const getNotificationIcon = (type, orderId) => {
    // Custom logic for orderId prefix
    if (orderId && typeof orderId === 'string') {
      if (orderId.startsWith('LAP')) return 'laptop';
      if (orderId.startsWith('ORD')) return 'cellphone';
    }
    switch (type) {
      case 'new_order': return 'shopping';
      case 'order_update': return 'package-variant';
      case 'payment': return 'credit-card';
      case 'promotion': return 'percent';
      case 'system': return 'cog';
      default: return 'bell';
    }
  };

  const getNotificationColor = (type, isRead) => {
    if (isRead) return theme.colors.gray;

    switch (type) {
      case 'new_order': return '#4CAF50';
      case 'order_update': return '#2196F3';
      case 'payment': return '#FF9800';
      case 'promotion': return '#E91E63';
      case 'system': return '#9C27B0';
      default: return theme.colors.primary;
    }
  };

  const getNotificationBgColor = (type, isRead) => {
    if (isRead) return '#F3F4F6';
    switch (type) {
      case 'new_order': return '#E8F5E9';
      case 'order_update': return '#E3F2FD';
      case 'payment': return '#FFF3E0';
      case 'promotion': return '#FCE4EC';
      case 'system': return '#F3E5F5';
      default: return '#F0F4FF';
    }
  };

  // Helper: get left border color by order type
  const getBorderColorByOrderType = (orderId) => {
    if (orderId && typeof orderId === 'string') {
      if (orderId.startsWith('LAP')) return '#1976D2'; // Blue for laptop
      if (orderId.startsWith('ORD')) return '#388E3C'; // Green for mobile
    }
    return '#E0E0E0'; // Default gray
  };

  // Helper: get status badge color
  const getStatusBadgeColor = (status) => {
    if (!status) return '#BDBDBD';
    const s = status.toLowerCase();
    if (s === 'confirmed') return '#43A047';
    if (s === 'out for delivery') return '#FB8C00';
    if (s === 'delivered') return '#1976D2';
    return '#BDBDBD';
  };

  // Helper: highlight price in body
  const highlightPrice = (body, price) => {
    if (!price) return body;
    const priceStr = `₹${price}`;
    if (body && body.includes(priceStr)) {
      const parts = body.split(priceStr);
      return <Text>{parts[0]}<Text style={{ color: '#1976D2', fontWeight: 'bold' }}>{priceStr}</Text>{parts[1]}</Text>;
    }
    return body;
  };

  const renderNotificationItem = ({ item }) => {
    const isRead = item.isRead;
    const notificationType = item.data?.type;
    const orderId = item.data?.orderId;
    const iconName = getNotificationIcon(notificationType, orderId);
    const iconColor = getNotificationColor(notificationType, isRead);
    const borderColor = getBorderColorByOrderType(orderId);
    const status = item.data?.status;
    const price = item.data?.price;
    const orderCategory = item.data?.orderCategory; // 'mobile' or 'laptop'

    return (
      <TouchableOpacity
        style={[
          styles.notificationItem,
          { borderLeftColor: borderColor },
          !isRead && styles.unreadItem
        ]}
        onPress={() => handleNotificationPress(item)}
        onLongPress={() => handleDeleteNotification(item.id)}
        activeOpacity={0.7}
      >
        <View style={[styles.notificationIcon, { borderColor: iconColor }]}>
          <Icon
            name={iconName}
            size={20}
            color={iconColor}
          />
        </View>
        <View style={styles.notificationContent}>
          <View style={styles.notificationHeader}>
            <Text style={[styles.notificationTitle, !isRead && styles.unreadText]}>
              {item.title}
            </Text>
            <Text style={styles.notificationTime}>
              {format(item.sentAt, 'MMM dd')}
            </Text>
          </View>
          {/* Order type badge */}
          {orderCategory && (
            <View style={[styles.orderTypeBadge, { backgroundColor: orderCategory === 'laptop' ? '#1976D2' : '#388E3C' }]}>
              <Text style={styles.orderTypeBadgeText}>
                {orderCategory === 'laptop' ? 'Laptop Order' : 'Mobile Order'}
              </Text>
            </View>
          )}
          {/* Status badge */}
          {status && (
            <View style={[styles.statusBadge, { backgroundColor: getStatusBadgeColor(status) }]}>
              <Text style={styles.statusBadgeText}>{status}</Text>
            </View>
          )}
          {/* Show full notification body, highlight price if present */}
          <Text style={styles.notificationBody}>
            {highlightPrice(item.body, price)}
          </Text>
        </View>
        {!isRead && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-left" size={22} color={theme.colors.text.primary} />
      </TouchableOpacity>

      <View style={styles.headerContent}>
        <Text style={styles.headerTitle}>Notifications</Text>
        {notifications.length > 0 && (
          <Text style={styles.headerSubtitle}>
            {notifications.filter(n => !n.isRead).length} unread
          </Text>
        )}
      </View>

      {notifications.length > 0 && (
        <TouchableOpacity onPress={handleMarkAllAsRead} style={styles.markAllButton}>
          <Icon name="check-all" size={18} color={theme.colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        {renderHeader()}
        <View style={styles.centerContainer}>
          <View style={styles.loadingIndicator}>
            <Icon name="bell-outline" size={48} color={theme.colors.gray} />
            <Text style={styles.loadingText}>Loading notifications...</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}
      {renderTabs()}
      {renderList()}

      {/* <TestNotification /> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsivePadding(20),
    paddingVertical: responsivePadding(16),
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
    marginLeft: responsiveMargin(16),
  },
  headerTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: '700',
    color: '#1F2937',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: responsiveWidth(14),
    color: '#6B7280',
    marginTop: 2,
  },
  markAllButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsivePadding(32),
  },
  loadingIndicator: {
    alignItems: 'center',
  },
  loadingText: {
    fontSize: responsiveWidth(16),
    color: '#6B7280',
    marginTop: responsiveMargin(16),
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: '600',
    color: '#374151',
    marginTop: responsiveMargin(16),
  },
  emptySubtitle: {
    fontSize: responsiveWidth(16),
    color: '#6B7280',
    marginTop: responsiveMargin(8),
  },
  notificationList: {
    paddingVertical: responsivePadding(8),
    paddingHorizontal: responsivePadding(16),
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(16),
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginVertical: responsiveMargin(4),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderLeftWidth: 5, // for colored border
    borderLeftColor: '#E0E0E0', // default, overridden dynamically
  },
  unreadItem: {
    backgroundColor: '#FEFEFE',
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    shadowOpacity: 0.08,
    elevation: 2,
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveMargin(12),
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  notificationContent: {
    flex: 1,
    minWidth: 0,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: responsiveMargin(6),
  },
  notificationTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: '#374151',
    flex: 1,
    marginRight: responsiveMargin(8),
    lineHeight: responsiveWidth(20),
  },
  unreadText: {
    fontWeight: '700',
    color: '#1F2937',
  },
  notificationBody: {
    fontSize: responsiveWidth(14),
    color: '#6B7280',
    lineHeight: responsiveWidth(20),
  },
  notificationTime: {
    fontSize: responsiveWidth(12),
    color: '#9CA3AF',
    fontWeight: '500',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary,
    marginLeft: responsiveMargin(8),
    marginTop: responsiveMargin(6),
  },
  separator: {
    height: 1,
    backgroundColor: 'transparent',
  },
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    marginHorizontal: 16,
    padding: 4,
    marginTop: responsiveMargin(10),
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeTabButton: {
    backgroundColor: theme.colors.primary,
  },
  tabText: {
    fontSize: 15,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '700',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 4,
    marginTop: 2,
  },
  statusBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
    textTransform: 'capitalize',
  },
  orderTypeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 4,
    marginTop: 2,
    marginRight: 8,
  },
  orderTypeBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
    textTransform: 'capitalize',
  },
});

export default Notification;