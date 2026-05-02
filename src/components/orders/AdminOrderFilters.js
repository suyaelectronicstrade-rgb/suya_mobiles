import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, Searchbar, IconButton, Badge } from 'react-native-paper';
import { responsivePadding } from '../../helpers/responsiveStyles';
import theme from '../../helpers/theme';

const AdminOrderFilters = ({ searchQuery, onSearchChange }) => {
  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search by order ID, model name..."
        onChangeText={onSearchChange}
        value={searchQuery}
        style={styles.searchBar}
        inputStyle={styles.searchInput}
        icon="magnify"
        iconColor={theme.colors.primary}
      />
    </View>
  );
};

const StatIcon = ({ icon, value, color }) => (
  <View style={styles.statIconContainer}>
    <IconButton
      icon={icon}
      size={28}
      iconColor={color || theme.colors.primary}
      style={styles.statIconButton}
    />
    <Badge style={styles.statBadge}>{value}</Badge>
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    paddingVertical: responsivePadding(4),
  },
  searchBar: {
    elevation: 0,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    height: 48,
    borderRadius: 12,
  },
  searchInput: {
    fontSize: 14,
  },
  iconStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsivePadding(8),
    paddingHorizontal: 8,
  },
  statIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  statIconButton: {
    backgroundColor: theme.colors.background,
    borderRadius: 24,
    margin: 0,
    padding: 0,
  },
  statBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: theme.colors.primary,
    color: '#fff',
    fontSize: 12,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    textAlign: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
});

export default AdminOrderFilters;
