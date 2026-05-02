import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, Modal, ScrollView, ActivityIndicator, TouchableOpacity, RefreshControl, InteractionManager } from 'react-native';
import { Chip, Button, IconButton } from 'react-native-paper';
import firestore from '@react-native-firebase/firestore';
import CView from '../../../components/common/CView';
import OrderItem from '../../../components/orders/OrderItem';
import AdminOrderFilters from '../../../components/orders/AdminOrderFilters';
import { styles } from '../styles/AdminOrders.styles';
import VerticalTabBar from '../../../components/orders/VerticalTabBar';
import { format } from 'date-fns';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { updateStoreId } from '../../../redux/authSlice';
import { getCurrentUser } from '../../../../api/authApi';
import theme from '../../../helpers/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { ORDER_STATUS_MAP } from '../../../utils/orderStatusHelper';
import { Calendar } from 'react-native-calendars';
import { FlashList } from '@shopify/flash-list';
import { responsivePadding } from '../../../helpers/responsiveStyles';

// Constants
const COLLECTIONS = {
  mobile: 'orders',
  tablet: 'tabletorders',
  laptop: 'laptopOrders',
};

const ORDER_TYPES = ['mobile', 'tablet', 'laptop'];
const PAGE_SIZE = 20;
const REALTIME_LIMIT = 50;

const ORDER_STATUS_TABS = [
  { key: 'all', title: 'All Orders' },
  ...Object.entries(ORDER_STATUS_MAP).map(([key, value]) => ({
    key,
    title: value.label
  }))
];

// Utility Functions
const getCollectionName = (orderType) => COLLECTIONS[orderType] || COLLECTIONS.mobile;

const getStorePrefix = (storeId) => storeId?.substring(0, Math.min(6, storeId.length)).toUpperCase();

const normalizeStatus = (status) => status?.toLowerCase() || '';
const normalizeStatusKey = (status) => normalizeStatus(status).replace(/\s+/g, '_');

const mergeOrders = (currentOrders = [], incomingOrders = []) => {
  const map = new Map();
  currentOrders.forEach(order => map.set(order.id, order));
  incomingOrders.forEach(order => map.set(order.id, order));

  return Array.from(map.values()).sort((a, b) => {
    const aTime = a.createdAt?.toDate?.()?.getTime?.() || 0;
    const bTime = b.createdAt?.toDate?.()?.getTime?.() || 0;
    return bTime - aTime;
  });
};

const AdminOrders = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { role, storeId } = useSelector(state => state.auth);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedDateRange, setSelectedDateRange] = useState({
    start: format(new Date(), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });
  const [isDateFiltered, setIsDateFiltered] = useState(true);
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [loadingByType, setLoadingByType] = useState({
    mobile: true,
    tablet: true,
    laptop: true,
  });
  const [refreshingByType, setRefreshingByType] = useState({
    mobile: false,
    tablet: false,
    laptop: false,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [storeFilterModalVisible, setStoreFilterModalVisible] = useState(false);
  const [selectedStores, setSelectedStores] = useState([]);
  const [allStores, setAllStores] = useState([]);
  const [orderTypeTab, setOrderTypeTab] = useState('mobile');
  const [collapsedSections, setCollapsedSections] = useState(new Set());
  const [ordersByType, setOrdersByType] = useState({
    mobile: [],
    tablet: [],
    laptop: [],
  });
  const [lastDocByType, setLastDocByType] = useState({
    mobile: null,
    tablet: null,
    laptop: null,
  });
  const [isLoadingMoreByType, setIsLoadingMoreByType] = useState({
    mobile: false,
    tablet: false,
    laptop: false,
  });
  const [hasMoreDataByType, setHasMoreDataByType] = useState({
    mobile: true,
    tablet: true,
    laptop: true,
  });

  const isSubadmin = role === 'subadmin';
  const subadminStorePrefix = useMemo(() => getStorePrefix(storeId), [storeId]);
  const orders = useMemo(() => ordersByType[orderTypeTab] ?? [], [ordersByType, orderTypeTab]);
  const loading = loadingByType[orderTypeTab];
  const isLoadingMore = isLoadingMoreByType[orderTypeTab];
  const hasMoreData = hasMoreDataByType[orderTypeTab];
  const lastDoc = lastDocByType[orderTypeTab];
  const isRefreshing = refreshingByType[orderTypeTab];

  // Fetch store ID for subadmin users
  useEffect(() => {
    if (!isSubadmin || storeId) return;

    const fetchStoreId = async () => {
      try {
        const { user } = await getCurrentUser();
        if (user?.storeId) dispatch(updateStoreId(user.storeId));
      } catch (error) {
        console.error('Error fetching store ID:', error);
      }
    };

    fetchStoreId();
  }, [isSubadmin, storeId, dispatch]);

  // Check if order belongs to subadmin's store
  const isOrderForSubadmin = useCallback((order) => {
    if (!isSubadmin || !subadminStorePrefix) return true;
    const orderPrefix = getStorePrefix(order.storeId);
    return subadminStorePrefix === orderPrefix;
  }, [isSubadmin, subadminStorePrefix]);

  // Get today's date string
  const todayStr = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

  // Check if section should be expanded by default
  const isSectionExpandedByDefault = useCallback((dateStr) => dateStr === todayStr, [todayStr]);

  // Check if section is collapsed
  const isSectionCollapsed = useCallback((dateStr) => {
    if (isSectionExpandedByDefault(dateStr)) return false;
    return !collapsedSections.has(dateStr);
  }, [isSectionExpandedByDefault, collapsedSections]);

  // Toggle section collapse/expand
  const toggleSection = useCallback((dateStr) => {
    setCollapsedSections(prev => {
      const newSet = new Set(prev);
      newSet.has(dateStr) ? newSet.delete(dateStr) : newSet.add(dateStr);
      return newSet;
    });
  }, []);

  // Fetch + realtime subscribe for ONLY the active device type
  useEffect(() => {
    let unsubscribe;

    const type = orderTypeTab;
    const collectionName = getCollectionName(type);

    const task = InteractionManager.runAfterInteractions(() => {
      let query = firestore().collection(collectionName).orderBy('createdAt', 'desc');

      if (isDateFiltered) {
        const start = new Date(selectedDateRange.start);
        start.setHours(0, 0, 0, 0);
        const end = new Date(selectedDateRange.end);
        end.setHours(23, 59, 59, 999);
        query = query.where('createdAt', '>=', start).where('createdAt', '<=', end);
      }

      const fetchInitialData = async () => {
        setLoadingByType(prev => ({ ...prev, [type]: true }));
        try {
          const snapshot = await query.limit(PAGE_SIZE).get();
          const orderList = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));

          setOrdersByType(prev => ({ ...prev, [type]: orderList }));
          setLastDocByType(prev => ({
            ...prev,
            [type]: snapshot.docs[snapshot.docs.length - 1] || null
          }));
          setHasMoreDataByType(prev => ({
            ...prev,
            [type]: snapshot.docs.length === PAGE_SIZE
          }));
        } catch (error) {
          console.error(`Error fetching ${type} orders:`, error);
        } finally {
          setLoadingByType(prev => ({ ...prev, [type]: false }));
        }
      };

      fetchInitialData();

      unsubscribe = query.limit(REALTIME_LIMIT).onSnapshot(snapshot => {
        // Use InteractionManager for snapshot processing if visible to avoid blocking navigation
        InteractionManager.runAfterInteractions(() => {
          const incomingOrders = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));

          const removedIds = new Set(
            snapshot.docChanges()
              .filter(change => change.type === 'removed')
              .map(change => change.doc.id)
          );

          setOrdersByType(prev => ({
            ...prev,
            [type]: mergeOrders(prev[type], incomingOrders)
              .filter(order => !removedIds.has(order.id))
          }));
        });
      }, (error) => {
        console.error(`Realtime listener error for ${type}:`, error);
      });
    });

    return () => {
      task.cancel();
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [selectedDateRange, isDateFiltered, orderTypeTab]);

  const refreshCurrentType = useCallback(async () => {
    const currentType = orderTypeTab;
    const collectionName = getCollectionName(currentType);
    setRefreshingByType(prev => ({ ...prev, [currentType]: true }));

    let query = firestore().collection(collectionName).orderBy('createdAt', 'desc');

    if (isDateFiltered) {
      const start = new Date(selectedDateRange.start);
      start.setHours(0, 0, 0, 0);
      const end = new Date(selectedDateRange.end);
      end.setHours(23, 59, 59, 999);
      query = query.where('createdAt', '>=', start).where('createdAt', '<=', end);
    }

    try {
      const snapshot = await query.limit(PAGE_SIZE).get();

      const orderList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setOrdersByType(prev => ({ ...prev, [currentType]: orderList }));
      setLastDocByType(prev => ({
        ...prev,
        [currentType]: snapshot.docs[snapshot.docs.length - 1] || null
      }));
      setHasMoreDataByType(prev => ({
        ...prev,
        [currentType]: snapshot.docs.length === PAGE_SIZE
      }));
    } catch (error) {
      console.error(`Error refreshing ${currentType} orders:`, error);
    } finally {
      setRefreshingByType(prev => ({ ...prev, [currentType]: false }));
    }
  }, [orderTypeTab, selectedDateRange, isDateFiltered]);

  // Load more orders
  const loadMoreOrders = useCallback(async () => {
    if (!hasMoreData || isLoadingMore || !lastDoc) return;

    setIsLoadingMoreByType(prev => ({ ...prev, [orderTypeTab]: true }));
    const collectionName = getCollectionName(orderTypeTab);

    let query = firestore().collection(collectionName).orderBy('createdAt', 'desc');

    if (isDateFiltered) {
      const start = new Date(selectedDateRange.start);
      start.setHours(0, 0, 0, 0);
      const end = new Date(selectedDateRange.end);
      end.setHours(23, 59, 59, 999);
      query = query.where('createdAt', '>=', start).where('createdAt', '<=', end);
    }

    try {
      const snapshot = await query
        .startAfter(lastDoc)
        .limit(PAGE_SIZE)
        .get();

      const newOrders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setOrdersByType(prev => ({
        ...prev,
        [orderTypeTab]: mergeOrders(prev[orderTypeTab], newOrders)
      }));
      setLastDocByType(prev => ({
        ...prev,
        [orderTypeTab]: snapshot.docs[snapshot.docs.length - 1] || null
      }));
      setHasMoreDataByType(prev => ({
        ...prev,
        [orderTypeTab]: snapshot.docs.length === PAGE_SIZE
      }));
    } catch (error) {
      console.error('Error loading more orders:', error);
    } finally {
      setIsLoadingMoreByType(prev => ({ ...prev, [orderTypeTab]: false }));
    }
  }, [orderTypeTab, hasMoreData, isLoadingMore, lastDoc, selectedDateRange, isDateFiltered]);

  // Update unique stores
  useEffect(() => {
    const stores = Array.from(new Set(orders.map(o => o.storeId).filter(Boolean)));
    setAllStores(stores);
  }, [orders]);

  // Filter and group orders
  const processedOrders = useMemo(() => {
    const baseOrders = isSubadmin ? orders.filter(isOrderForSubadmin) : orders;

    const searchLower = searchQuery.toLowerCase();
    const filtered = baseOrders.filter(order => {
      if (!searchQuery.trim()) return true;
      return (
        order.orderId?.toLowerCase().includes(searchLower) ||
        order.customerName?.toLowerCase().includes(searchLower) ||
        order.customerEmail?.toLowerCase().includes(searchLower) ||
        order.modelName?.toLowerCase().includes(searchLower)
      );
    }).filter(order =>
      !selectedStores.length || selectedStores.includes(order.storeId)
    );

    return filtered;
  }, [orders, searchQuery, selectedStores, isSubadmin, isOrderForSubadmin]);

  // Efficiently calculate counts and grouped data
  const { flattenedData, tabCounts } = useMemo(() => {
    const counts = { all: 0 };
    ORDER_STATUS_TABS.forEach(({ key }) => { if (key !== 'all') counts[key] = 0; });

    // 1. Single pass to calculate all status counts
    processedOrders.forEach(order => {
      counts.all++;
      const statusKey = normalizeStatusKey(order.status);
      if (counts.hasOwnProperty(statusKey)) {
        counts[statusKey]++;
      }
    });

    // 2. Filter and Group only active tab
    const activeStatusOrders = activeTab === 'all'
      ? processedOrders
      : processedOrders.filter(o => normalizeStatusKey(o.status) === activeTab);

    const dateGroups = {};
    activeStatusOrders.forEach(order => {
      const createdDate = order.createdAt?.toDate?.();
      if (!createdDate) return;
      const dateKey = format(createdDate, 'yyyy-MM-dd');
      const dateLabel = format(createdDate, 'dd/MM/yyyy');
      if (!dateGroups[dateKey]) {
        dateGroups[dateKey] = { label: dateLabel, items: [] };
      }
      dateGroups[dateKey].items.push(order);
    });

    // 3. Flatten for FlashList with headers
    const flattened = [];
    Object.entries(dateGroups)
      .sort(([dateKeyA], [dateKeyB]) => dateKeyB.localeCompare(dateKeyA))
      .forEach(([dateKey, payload]) => {
        const isCollapsed = isSectionCollapsed(dateKey);

        // Add Header
        flattened.push({
          type: 'header',
          title: payload.label,
          dateKey,
          count: payload.items.length,
          isCollapsed,
          isToday: isSectionExpandedByDefault(dateKey)
        });

        // Add Items if not collapsed
        if (!isCollapsed) {
          payload.items.sort((a, b) => {
            const bTime = b.createdAt?.toDate?.()?.getTime() || 0;
            const aTime = a.createdAt?.toDate?.()?.getTime() || 0;
            return bTime - aTime;
          }).forEach(item => {
            flattened.push({ type: 'item', ...item });
          });
        }
      });

    return {
      flattenedData: flattened,
      tabCounts: counts
    };
  }, [processedOrders, activeTab, isSectionCollapsed, isSectionExpandedByDefault]);

  // Build tabs with counts
  const tabs = useMemo(() =>
    ORDER_STATUS_TABS.map(({ key, title }) => ({
      key,
      title,
      count: tabCounts[key] || 0
    })),
    [tabCounts]
  );

  // Callbacks
  const handleOrderPress = useCallback((order) => {
    const screenMap = {
      laptop: 'LaptopOrderDetailsScreen',
      tablet: 'TabletOrderDetailsScreen',
      mobile: 'MobileOrderDetailsScreen',
    };
    navigation.navigate(screenMap[orderTypeTab], { selectedOrder: order });
  }, [navigation, orderTypeTab]);

  const handleTypeTabChange = useCallback((type) => {
    setOrderTypeTab(type);
  }, []);

  const handleStoreFilterToggle = useCallback((storeKey) => {
    setSelectedStores(prev =>
      prev.includes(storeKey)
        ? prev.filter(s => s !== storeKey)
        : [...prev, storeKey]
    );
  }, []);

  // Render Methods
  const renderStoreFilterModal = () => (
    <Modal
      visible={storeFilterModalVisible}
      animationType="slide"
      transparent
      onRequestClose={() => setStoreFilterModalVisible(false)}
    >
      <View style={{
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <View style={{
          backgroundColor: '#fff',
          borderRadius: 16,
          padding: 24,
          width: '90%',
          maxHeight: '80%',
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', flex: 1 }}>Filter by Store</Text>
            <IconButton icon="close" onPress={() => setStoreFilterModalVisible(false)} />
          </View>
          <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {allStores.map(store => {
              const isSelected = selectedStores.includes(store);
              return (
                <Chip
                  key={store}
                  selected={isSelected}
                  onPress={() => handleStoreFilterToggle(store)}
                  style={{
                    margin: 4,
                    backgroundColor: isSelected ? '#e3f2fd' : undefined,
                  }}
                  textStyle={{ fontWeight: 'bold' }}
                  icon={isSelected ? "check" : undefined}
                >
                  {store}
                </Chip>
              );
            })}
          </ScrollView>
          <View style={{ flexDirection: 'row', marginTop: 24 }}>
            <Button
              mode="outlined"
              onPress={() => setSelectedStores([])}
              style={{ flex: 1, marginRight: 8 }}
            >
              Clear
            </Button>
            <Button
              mode="contained"
              onPress={() => setStoreFilterModalVisible(false)}
              style={{ flex: 1, marginLeft: 8 }}
            >
              Apply
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderSectionHeader = ({ section }) => (
    <TouchableOpacity
      style={[styles.dateHeader, section.isCollapsed && styles.collapsedDateHeader]}
      onPress={() => toggleSection(section.dateKey)}
      activeOpacity={0.7}
    >
      <View style={styles.dateHeaderContent}>
        <Text style={styles.dateText}>{section.title}</Text>
        <Text style={styles.dateCount}>
          {section.isCollapsed ? `${section.count} orders (tap to expand)` : `${section.count} orders`}
        </Text>
      </View>
      <View style={styles.dateHeaderActions}>
        {section.isToday && <View style={styles.todayBadge}><Text style={styles.todayText}>Today</Text></View>}
        <Icon
          name={section.isCollapsed ? "chevron-down" : "chevron-up"}
          size={20}
          color={theme.colors.textSecondary}
        />
      </View>
    </TouchableOpacity>
  );

  const renderHorizontalDatePicker = () => {
    return (
      <View style={styles.horizontalDateContainer}>
        <View style={styles.datePickerHeader}>
          <Text style={styles.datePickerTitle}>Filters</Text>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {!isSubadmin && (
              <TouchableOpacity
                onPress={() => setStoreFilterModalVisible(true)}
                style={[styles.allOrdersButton, selectedStores.length > 0 && styles.allOrdersButtonActive]}
              >
                <Icon
                  name="store"
                  size={14}
                  color={selectedStores.length > 0 ? theme.colors.primary : "#495057"}
                  style={{ marginRight: 4 }}
                />
                <Text style={[styles.allOrdersText, selectedStores.length > 0 && styles.allOrdersTextActive]}>
                  {selectedStores.length > 0 ? `Stores (${selectedStores.length})` : "Stores"}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => setIsCalendarVisible(true)}
              style={[styles.allOrdersButton, isDateFiltered && styles.allOrdersButtonActive]}
            >
              <Icon
                name="calendar-range"
                size={14}
                color={isDateFiltered ? theme.colors.primary : "#495057"}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.allOrdersText, isDateFiltered && styles.allOrdersTextActive]}>
                {isDateFiltered ? `${selectedDateRange.start === selectedDateRange.end ? format(new Date(selectedDateRange.start), 'dd MMM') : 'Date Range'}` : "All History"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Calendar Modal */}
        <Modal
          visible={isCalendarVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsCalendarVisible(false)}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
            <View style={{ backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden' }}>
              <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Select Date Range</Text>
                <IconButton icon="close" onPress={() => setIsCalendarVisible(false)} />
              </View>
              <Calendar
                markingType={'period'}
                markedDates={(() => {
                  const marked = {};
                  if (selectedDateRange.start && selectedDateRange.end) {
                    let start = new Date(selectedDateRange.start);
                    let end = new Date(selectedDateRange.end);

                    // Ensure dates are valid and start is before end
                    if (start > end) [start, end] = [end, start];

                    const curr = new Date(start);
                    while (curr <= end) {
                      const dateStr = format(curr, 'yyyy-MM-dd');
                      marked[dateStr] = {
                        color: theme.colors.primary + '33', // Lighter color for middle
                        textColor: theme.colors.primary,
                        ...(dateStr === selectedDateRange.start ? { startingDay: true, color: theme.colors.primary, textColor: 'white' } : {}),
                        ...(dateStr === selectedDateRange.end ? { endingDay: true, color: theme.colors.primary, textColor: 'white' } : {}),
                      };
                      if (selectedDateRange.start === selectedDateRange.end && dateStr === selectedDateRange.start) {
                        marked[dateStr] = { selected: true, color: theme.colors.primary, textColor: 'white', startingDay: true, endingDay: true };
                      }
                      curr.setDate(curr.getDate() + 1);
                    }
                  }
                  return marked;
                })()}
                onDayPress={(day) => {
                  // If we already have a range, or no start, start a new one
                  if (!selectedDateRange.start || (selectedDateRange.start !== selectedDateRange.end)) {
                    setSelectedDateRange({ start: day.dateString, end: day.dateString });
                  } else {
                    // We have exactly one date selected (start == end)
                    if (day.dateString < selectedDateRange.start) {
                      setSelectedDateRange({ start: day.dateString, end: selectedDateRange.end });
                    } else {
                      setSelectedDateRange({ ...selectedDateRange, end: day.dateString });
                    }
                  }
                }}
                theme={{
                  todayTextColor: theme.colors.primary,
                  selectedDayBackgroundColor: theme.colors.primary,
                  selectedDayTextColor: '#ffffff',
                  arrowColor: theme.colors.primary,
                  textDayFontWeight: '500',
                  textMonthFontWeight: 'bold',
                }}
              />
              <View style={{ padding: 16, flexDirection: 'row', gap: 10 }}>
                <Button
                  mode="outlined"
                  style={{ flex: 1 }}
                  onPress={() => {
                    setIsDateFiltered(false);
                    setIsCalendarVisible(false);
                  }}
                >
                  Clear Filter
                </Button>
                <Button
                  mode="contained"
                  style={{ flex: 1 }}
                  onPress={() => {
                    setIsDateFiltered(true);
                    setIsCalendarVisible(false);
                  }}
                >
                  Apply
                </Button>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  };

  return (
    <CView edges={['top']} style={styles.container}>
      <FlashList
        data={flattenedData}
        estimatedItemSize={120}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          if (item.type === 'header') {
            return renderSectionHeader({ section: item });
          }
          return (
            <OrderItem
              order={item}
              onPress={handleOrderPress}
              orderType={orderTypeTab}
              hidePrice={isSubadmin}
            />
          );
        }}
        keyExtractor={(item, index) =>
          item.type === 'header' ? `header-${item.dateKey}` : `order-${item.id}-${index}`
        }
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={
          <>
            <View style={styles.filterContainer}>
              <AdminOrderFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
              {renderHorizontalDatePicker()}
              <View style={styles.typeTabsContainer}>
                {ORDER_TYPES.map((type, index, arr) => (
                  <TouchableOpacity
                    key={type}
                    activeOpacity={0.8}
                    onPress={() => handleTypeTabChange(type)}
                    style={[
                      styles.typeButton,
                      {
                        backgroundColor: orderTypeTab === type ? theme.colors.primary : '#fff',
                        borderColor: theme.colors.primary,
                        borderWidth: 1,
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingHorizontal: responsivePadding(4),
                      },
                      index === 0 && styles.typeButtonFirst,
                      index === arr.length - 1 && styles.typeButtonLast,
                    ]}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 10,
                        fontWeight: '700',
                        color: orderTypeTab === type ? '#fff' : theme.colors.primary,
                        textAlign: 'center',
                        flex: 1
                      }}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            {renderStoreFilterModal()}
            <VerticalTabBar tabs={tabs} activeTab={activeTab} onTabPress={setActiveTab} />
            {loading && orders.length > 0 && (
              <View style={styles.loadingMore}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
                <Text style={styles.loadingMoreText}>{`Syncing ${orderTypeTab} orders...`}</Text>
              </View>
            )}
          </>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginBottom: 16 }} />
              <Text style={styles.emptyStateText}>{`Loading ${orderTypeTab} orders...`}</Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                {isSubadmin ? `No ${orderTypeTab} orders for your store` : `No ${orderTypeTab} orders found`}
              </Text>
            </View>
          )
        }
        onEndReached={loadMoreOrders}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshCurrentType}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        ListFooterComponent={
          isLoadingMore && (
            <View style={styles.loadingMore}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text style={styles.loadingMoreText}>Loading more orders...</Text>
            </View>
          )
        }
        getItemType={(item) => item.type}
      />
    </CView>
  );
};

export default AdminOrders;
