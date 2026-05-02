import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../helpers/theme';

const NoData = ({ message = "No data found", icon = "database-off" }) => (
  <View style={styles.container}>
    <Icon name={icon} size={48} color={theme.colors.placeholder} />
    <Text style={styles.text}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    minHeight: 200, // Ensures visibility even in small lists
    width: '100%',
  },
  text: {
    marginTop: 12,
    color: theme.colors.textSecondary || '#888',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default NoData;
