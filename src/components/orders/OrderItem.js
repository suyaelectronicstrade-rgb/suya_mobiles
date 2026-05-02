import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Badge } from 'react-native-paper';
import theme from '../../helpers/theme';
import { format } from 'date-fns';
import { responsiveWidth } from '../../helpers/responsiveStyles';
import { getStatusConfig } from '../../utils/orderStatusHelper';

const OrderItem = ({ order, onPress, orderType = 'mobile', hidePrice = false }) => {
  const [imageError, setImageError] = React.useState(false);
  const effectiveOrderType = order?.orderType || orderType;
  const getStatusColor = (status) => getStatusConfig(status).color;
  const getStatusLabel = (status) => getStatusConfig(status).label;

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    return format(date, 'dd MMM yyyy, HH:mm');
  };

  return (
    <TouchableOpacity style={styles.orderItem} onPress={() => onPress && onPress(order)}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text numberOfLines={1} style={styles.orderId}>#{order?.orderId}</Text>
          <Badge style={[styles.statusBadge, { backgroundColor: getStatusColor(order?.status) }]}>
            {getStatusLabel(order?.status)}
          </Badge>
        </View>
      </View>

      <View style={styles.content}>
        {effectiveOrderType === 'laptop' && (!order.deviceImages?.[0] || imageError) ? (
          <Icon name="laptop" size={60} color={theme.colors.primary} style={styles.image} />
        ) : (
          <FastImage
            source={{ uri: effectiveOrderType === 'laptop' ? (order.deviceImages?.[0] || '') : order.image, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        )}
        <View style={styles.details}>
          <Text style={styles.modelName} numberOfLines={1}>
            {order.model || order.modelName}
          </Text>
          <Text style={styles.variant} numberOfLines={1}>
            {order.specs ? Object.entries(order.specs).map(([k, v]) => `${k.toUpperCase()}: ${v}`).join(', ') : (order?.variant?.storage || 'Standard')}
          </Text>
          {order.storeId && (
            <Text style={{ fontSize: 12, color: theme.colors.textSecondary, marginBottom: 2 }}>Store ID: {order.storeId}</Text>
          )}
          <View style={styles.priceRow}>
            {!hidePrice && (
              <Text style={styles.price}>₹{order?.pricing?.finalPrice}</Text>
            )}
            {order?.deviceCondition?.defectStats?.total > 0 && (
              <Badge style={styles.defectBadge}>
                {order.deviceCondition.defectStats.total} issues
              </Badge>
            )}
          </View>
        </View>
        <Icon name="chevron-right" size={24} color={theme.colors.disabled} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  orderItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: responsiveWidth(14),
    marginBottom: responsiveWidth(12),
    borderWidth: 1,
    borderColor: '#F1F3F5',
    elevation: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveWidth(12),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderId: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.primary,
    maxWidth: responsiveWidth(230)
  },
  date: {
    fontSize: 11,
    color: theme.colors.textSecondary,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: responsiveWidth(56),
    height: responsiveWidth(56),
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  details: {
    flex: 1,
    marginLeft: 12,
  },
  modelName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 2,
  },
  variant: {
    fontSize: 12,
    color: '#6C757D',
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 6,
  },
  defectBadge: {
    backgroundColor: theme.colors.error + '10',
    color: theme.colors.error,
    fontWeight: '700',
  }
});

export default React.memo(OrderItem);
