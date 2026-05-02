import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { responsiveWidth, responsiveMargin } from '../helpers/responsiveStyles';
import theme from '../helpers/theme';

const StatItem = ({ value, label }) => (
  <View style={styles.statItem}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const ProfileStats = () => {
  return (
    <View style={styles.container}>
      <StatItem value="12" label="Bookings" />
      <View style={styles.divider} />
      <StatItem value="4.9" label="Rating" />
      <View style={styles.divider} />
      <StatItem value="6" label="Reviews" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: theme.glass.background,
    borderRadius: theme.card.borderRadius,
    padding: responsiveWidth(16),
    marginVertical: responsiveMargin(16),
    borderWidth: 1,
    borderColor: theme.glass.border,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: responsiveWidth(24),
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  statLabel: {
    fontSize: responsiveWidth(12),
    color: theme.colors.textSecondary,
  },
  divider: {
    width: 1,
    height: '100%',
    backgroundColor: theme.glass.border,
  },
});

export default ProfileStats;
