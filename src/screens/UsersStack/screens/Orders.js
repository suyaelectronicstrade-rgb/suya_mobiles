import React, { useState, useEffect } from 'react';
import { FlatList, View, TouchableOpacity, StatusBar, ScrollView, ToastAndroid, StyleSheet } from 'react-native';
import { Card, Text, Button, ActivityIndicator, Badge, Searchbar } from 'react-native-paper';
import CView from '../../../components/common/CView';
import theme from '../../../helpers/theme';
import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { getUserOrders } from '../../../../api/orderApi';
import { getUserLaptopOrders } from '../../../../api/laptopOrderApi';
import auth from '@react-native-firebase/auth';
import { styles as existingStyles } from '../styles/OrdersStyles';
import { getStatusConfig } from '../../../utils/orderStatusHelper';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [activeTab, setActiveTab] = useState('mobile'); // Update to support 'mobile', 'tablet', 'laptop'
  const navigation = useNavigation();

  useEffect(() => {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      navigation.replace('Login');
      return;
    }
    loadOrders(currentUser.uid);
  }, [activeTab, navigation]);

  const loadOrders = async (userId) => {
    try {
      setLoading(true);
      setError(null);
      let ordersList = [];

      switch (activeTab) {
        case 'mobile':
          ordersList = await getUserOrders(userId, 'mobile');
          break;
        case 'tablet':
          ordersList = await getUserOrders(userId, 'tablet');
          break;
        case 'laptop':
          ordersList = await getUserLaptopOrders(userId);
          break;
      }

      // Only show orders that have been admin updated
      ordersList = ordersList.filter(order => order?.pricing?.modifiedByAdmin);
      setOrders(ordersList);
    } catch (error) {
      console.error('Error loading orders:', error);
      setError('Failed to load orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message) => {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  };

  const filterOrders = () => {
    let filtered = [...orders];

    if (searchQuery.trim()) {
      filtered = filtered.filter(order =>
        order.orderId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.modelName?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterStatus !== 'All') {
      filtered = filtered.filter(order =>
        order.status?.toLowerCase() === filterStatus.toLowerCase().replace(/ /g, '_')
      );
    }

    filtered.sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt?.toDate() : new Date();
      const dateB = b.createdAt?.toDate ? b.createdAt?.toDate() : new Date();
      return dateB - dateA;
    });

    return filtered;
  };

  const renderOrderCard = ({ item }) => {
    const orderDate = item.createdAt?.toDate ?
      new Date(item.createdAt?.toDate()) : new Date();
    const deviceCondition = item.deviceCondition || {};
    const defects = deviceCondition.defectsSummary || deviceCondition.defects || {};
    const defectCategories = [
      { key: 'generalIssues', label: 'General', icon: 'alert-circle', color: theme.colors.error },
      { key: 'screenIssues', label: 'Screen', icon: 'cellphone', color: theme.colors.warning },
      { key: 'bodyIssues', label: 'Body', icon: 'tablet', color: theme.colors.warning },
      { key: 'functionalIssues', label: 'Functional', icon: 'cog', color: theme.colors.info },
      { key: 'bonuses', label: 'Bonuses', icon: 'plus-circle', color: theme.colors.success }
    ];
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => navigation.navigate('OrderDetails', {
          orderId: item.id,
          orderType: activeTab
        })}
      >
        <Card style={existingStyles.orderCard}>
          <Card.Content>
            <View style={existingStyles.orderHeader}>
              <View style={existingStyles.idSection}>
                <Text style={existingStyles.orderIdLabel}>ORDER #{item.orderId}</Text>
                <Text style={existingStyles.orderDate}>
                  {orderDate.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </Text>
              </View>
              <View style={[existingStyles.statusBadgeSmall, { backgroundColor: getStatusConfig(item.status).color }]}>
                <Text style={existingStyles.statusBadgeTextSmall}>
                  {getStatusConfig(item.status).label}
                </Text>
              </View>
            </View>

            <View style={existingStyles.divider} />

            <View style={existingStyles.productSection}>
              {item.orderType === 'laptop' && !(item.deviceImages?.[0]) ? (
                <MaterialCommunityIcons name="laptop" size={48} color={theme.colors.primary} style={existingStyles.productImage} />
              ) : (
                <FastImage
                  source={{ uri: item.orderType === 'laptop' ? (item.deviceImages?.[0] || '') : item.image, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
                  style={existingStyles.productImage}
                  resizeMode="contain"
                />
              )}
              <View style={existingStyles.productInfo}>
                <Text style={existingStyles.productName} numberOfLines={2} ellipsizeMode="tail">
                  {item.modelName}
                </Text>
                <Text style={existingStyles.variant}>
                  {item.variant?.storage || 'Standard'}
                </Text>
                <Text style={existingStyles.finalPrice}>
                  ₹ {item.pricing?.finalPrice || item.pricing?.basePrice}
                </Text>
              </View>
            </View>

            {defects && Object.keys(defects).length > 0 && (
              <View style={{ marginTop: 8 }}>
                {defectCategories.map(cat => {
                  const arr = defects[cat.key] || [];
                  if (!arr.length) return null;
                  return (
                    <View key={cat.key} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                      <Icon name={cat.icon} size={16} color={cat.color} style={{ marginRight: 4 }} />
                      <Text style={{ fontWeight: 'bold', marginRight: 4 }}>{cat.label}:</Text>
                      {arr.slice(0, 2).map((d, i) => (
                        <Text key={d.id || i} style={{ marginRight: 4 }}>{d.label}</Text>
                      ))}
                      {arr.length > 2 && <Text>+{arr.length - 2} more</Text>}
                    </View>
                  );
                })}
              </View>
            )}

              <Icon name="truck-delivery-outline" size={18} color={getStatusConfig(item.status).color} />
              <Text style={[existingStyles.deliveryText, { color: getStatusConfig(item.status).color }]}>
                {getStatusConfig(item.status).description}
              </Text>
          </Card.Content>
        </Card>
      </TouchableOpacity>
    );
  };


  const renderFilterChips = () => {
    const statuses = [
      'All',
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'rejected_by_user'
    ];

    return (
      <View style={existingStyles.filterScrollView}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={existingStyles.filtersContainer}
        >
          {statuses.map(status => (
            <TouchableOpacity
              key={status}
              style={[
                existingStyles.filterChip,
                filterStatus === status && existingStyles.filterChipActive
              ]}
              onPress={() => setFilterStatus(status)}
            >
              <Text
                style={[
                  existingStyles.filterChipText,
                  filterStatus === status && existingStyles.filterChipTextActive
                ]}
              >
                {status === 'All' ? status : status.split('_').map(word =>
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderTabToggle = () => (
    <View style={styles.tabContainer}>
      {['mobile', 'tablet', 'laptop'].map((tab, index) => (
        <TouchableOpacity
          key={tab}
          style={[
            styles.tab,
            {
              borderTopLeftRadius: index === 0 ? 20 : 0,
              borderBottomLeftRadius: index === 0 ? 20 : 0,
              borderTopRightRadius: index === 2 ? 20 : 0,
              borderBottomRightRadius: index === 2 ? 20 : 0,
              backgroundColor: activeTab === tab ? theme.colors.primary : '#fff',
            },
            styles.tabButton
          ]}
          onPress={() => setActiveTab(tab)}
        >
          <Text style={{
            color: activeTab === tab ? '#fff' : theme.colors.primary,
            fontWeight: 'bold'
          }}>
            {`${tab.charAt(0).toUpperCase()}${tab.slice(1)}`}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (loading && orders.length === 0) {
    return (
      <CView style={[existingStyles.container, existingStyles.centerContent]}>
        <StatusBar backgroundColor={theme.colors.surface} barStyle="dark-content" />
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={existingStyles.loadingText}>Loading your orders...</Text>
      </CView>
    );
  }

  if (error && orders.length === 0) {
    return (
      <CView style={[existingStyles.container, existingStyles.centerContent]}>
        <StatusBar backgroundColor={theme.colors.surface} barStyle="dark-content" />
        <Icon name="alert-circle-outline" size={64} color={theme.colors.error} />
        <Text style={existingStyles.errorText}>{error}</Text>
        <Button
          mode="contained"
          onPress={() => loadOrders(auth().currentUser?.uid)}
          style={existingStyles.retryButton}
          icon="refresh"
        >
          Retry
        </Button>
      </CView>
    );
  }

  const filteredOrders = filterOrders();

  return (
    <CView edges={['top', 'bottom']} style={existingStyles.container}>
      <StatusBar backgroundColor={theme.colors.surface} barStyle="dark-content" />
      <View style={existingStyles.header}>
        <TouchableOpacity 
          onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('DrawerStack')} 
          style={existingStyles.backButton}
        >
          <Icon name="arrow-left" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <Text style={existingStyles.headerTitle}>My Orders</Text>
      </View>

      {renderTabToggle()}

      <View style={existingStyles.searchContainer}>
        <Searchbar
          placeholder="Search by order ID or product"
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={existingStyles.searchBar}
          iconColor={theme.colors.primary}
        />
      </View>

      {renderFilterChips()}

      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrderCard}
        contentContainerStyle={existingStyles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={existingStyles.emptyContainer}>
            <Icon name="package-variant" size={80} color={theme.colors.disabled} />
            <Text style={existingStyles.emptyTitle}>No orders found</Text>
            <Text style={existingStyles.emptyText}>
              {searchQuery || filterStatus !== 'All'
                ? 'Try changing your search or filters'
                : 'Your ordered items will appear here'}
            </Text>
            {(searchQuery || filterStatus !== 'All') && (
              <Button
                mode="outlined"
                onPress={() => {
                  setSearchQuery('');
                  setFilterStatus('All');
                }}
                style={existingStyles.clearButton}
                icon="filter-remove-outline"
              >
                Clear Filters
              </Button>
            )}
          </View>
        }
        refreshing={loading}
        onRefresh={() => loadOrders(auth().currentUser?.uid)}
      />
    </CView>
  );
};

const styles = StyleSheet.create({
  ...existingStyles,
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 12,
    marginHorizontal: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Orders;