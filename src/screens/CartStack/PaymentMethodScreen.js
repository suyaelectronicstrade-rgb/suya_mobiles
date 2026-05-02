import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding } from '../../helpers/responsiveStyles';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import CView from '../../components/common/CView';

const paymentMethods = [
  { key: 'card', label: 'Credit/Debit Card', icon: 'credit-card-outline' },
  { key: 'upi', label: 'UPI', icon: 'bank-transfer' },
  { key: 'netbanking', label: 'Net Banking', icon: 'bank-outline' },
  { key: 'wallet', label: 'Wallets', icon: 'wallet-outline' },
  { key: 'cod', label: 'Cash on Delivery', icon: 'cash' },
];

export default function PaymentMethodScreen() {
  const navigation = useNavigation();
  const [selected, setSelected] = useState('card');

  return (
    <CView style={styles.container}>
      <Text style={styles.title}>Select Payment Method</Text>
      {paymentMethods.map(method => (
        <TouchableOpacity
          key={method.key}
          style={[styles.methodRow, selected === method.key && styles.methodRowActive]}
          onPress={() => setSelected(method.key)}
        >
          <Icon name={method.icon} size={22} color={selected === method.key ? theme.colors.primary : theme.colors.textSecondary} />
          <Text style={[styles.methodLabel, selected === method.key && styles.methodLabelActive]}>{method.label}</Text>
          {selected === method.key && <Icon name="check-circle" size={20} color={theme.colors.primary} style={{ marginLeft: 'auto' }} />}
        </TouchableOpacity>
      ))}
      <TouchableOpacity style={styles.continueBtn} onPress={() => navigation.navigate('PaymentAuthorization', { method: selected })}>
        <Text style={styles.continueBtnText}>Continue</Text>
      </TouchableOpacity>
    </CView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, padding: responsivePadding(16) },
  title: { fontSize: responsiveWidth(18), fontWeight: 'bold', color: theme.colors.text, marginBottom: 14 },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.placeholder,
    marginBottom: 10,
    backgroundColor: theme.colors.surface,
  },
  methodRowActive: {
    borderColor: theme.colors.primary,
    backgroundColor: '#eafbe7',
  },
  methodLabel: {
    marginLeft: 12,
    fontSize: responsiveWidth(15),
    color: theme.colors.text,
  },
  methodLabelActive: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  continueBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 18,
  },
  continueBtnText: {
    color: theme.colors.surface,
    fontWeight: 'bold',
    fontSize: responsiveWidth(16),
  },
});
