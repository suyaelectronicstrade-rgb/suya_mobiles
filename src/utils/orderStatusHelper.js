/**
 * Shared order status constants and helpers for both User and Admin apps.
 */

export const ORDER_STATUS_MAP = {
  pending: {
    label: 'Pending',
    color: '#757575',
    icon: 'clock-outline',
    description: 'Order pending confirmation'
  },
  confirmed: {
    label: 'Confirmed',
    color: '#9C27B0',
    icon: 'check-bold',
    description: 'Order confirmed - Processing will begin soon'
  },
  processing: {
    label: 'Processing',
    color: '#FF9800',
    icon: 'cog',
    description: 'Order confirmed - Preparing for shipment'
  },
  shipped: {
    label: 'Shipped',
    color: '#2196F3',
    icon: 'truck-fast',
    description: 'Order shipped'
  },
  out_for_delivery: {
    label: 'Out for Delivery',
    color: '#00BCD4',
    icon: 'moped',
    description: 'Out for delivery - Arriving today'
  },
  delivered: {
    label: 'Delivered',
    color: '#4CAF50',
    icon: 'check-decagram',
    description: 'Delivered successfully'
  },
  cancelled: {
    label: 'Cancelled',
    color: '#F44336',
    icon: 'close-circle',
    description: 'Order cancelled'
  },
  rejected_by_user: {
    label: 'Rejected',
    color: '#F44336',
    icon: 'account-cancel',
    description: 'Order rejected by you'
  }
};

/**
 * Gets the status configuration for a given status string.
 */
export const getStatusConfig = (status) => {
  const key = status?.toLowerCase()?.replace(/\s+/g, '_') || 'pending';
  return ORDER_STATUS_MAP[key] || {
    label: status || 'Pending',
    color: '#757575',
    icon: 'help-circle-outline',
    description: 'Processing order'
  };
};

/**
 * Gets the collection name based on device type.
 */
export const getOrderCollection = (deviceType) => {
  switch (deviceType?.toLowerCase()) {
    case 'tablet': return 'tabletorders';
    case 'laptop': return 'laptopOrders';
    default: return 'orders';
  }
};
