import React from 'react';
import { StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { responsiveHeight, responsivePadding, responsiveRadius } from '../../helpers/responsiveStyles';
import theme from '../../helpers/theme';
import { getStatusColor } from './orderUtils';

const OrderStatusPicker = ({ currentStatus, onStatusChange, disabled = false, onDisabledPress, statusOptions }) => {
  const defaultStatuses = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'out for delivery',
    'delivered',
    'cancelled',
    'rejected_by_user',
  ];

  const statuses = statusOptions || defaultStatuses;

  const normalize = (s) => s?.toLowerCase();

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Update Status:</Text>
      <View style={styles.statusList}>
        {statuses.map((status) => {
          const isActive = normalize(currentStatus) === normalize(status);
          return (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusButton,
                { backgroundColor: getStatusColor(status) },
                isActive && styles.activeStatus,
                disabled && { opacity: 0.5 },
              ]}
              onPress={() => {
                if (disabled) {
                  if (onDisabledPress) onDisabledPress();
                  return;
                }
                onStatusChange(status);
              }}
              disabled={disabled}
            >
              <Text style={styles.statusText}>{status.charAt(0).toUpperCase() + status.slice(1)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: responsiveHeight(12),
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(10),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusButton: {
    paddingHorizontal: responsivePadding(14),
    paddingVertical: responsivePadding(8),
    borderRadius: responsiveRadius(20),
    marginBottom: responsiveHeight(4),
  },
  activeStatus: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 2,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
});

export default OrderStatusPicker;
