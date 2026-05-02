import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding } from '../../helpers/responsiveStyles';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import CView from '../../components/common/CView';

export default function PaymentFailureScreen() {
  const navigation = useNavigation();
  return (
    <CView style={styles.container}>
      <Icon name="close-circle" size={64} color={theme.colors.error} style={{ marginBottom: 18 }} />
      <Text style={styles.title}>Payment Failed</Text>
      <Text style={styles.info}>Reason: Insufficient Funds</Text>
      <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.actionBtnText}>Retry Payment</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Help')}>
        <Text style={styles.actionBtnText}>Contact Support</Text>
      </TouchableOpacity>
    </CView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, alignItems: 'center', justifyContent: 'center', padding: responsivePadding(16) },
  title: { fontSize: responsiveWidth(20), fontWeight: 'bold', color: theme.colors.error, marginBottom: 8 },
  info: { color: theme.colors.text, fontSize: responsiveWidth(15), marginBottom: 2 },
  actionBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 12,
    width: '80%',
  },
  actionBtnText: {
    color: theme.colors.surface,
    fontWeight: 'bold',
    fontSize: responsiveWidth(15),
  },
});
