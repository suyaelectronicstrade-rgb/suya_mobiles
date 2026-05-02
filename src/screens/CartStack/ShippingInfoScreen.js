import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding } from '../../helpers/responsiveStyles';
import CView from '../../components/common/CView';

export default function ShippingInfoScreen() {
  const navigation = useNavigation();
  const [address, setAddress] = useState({
    name: '',
    address: '',
    phone: '',
    city: '',
    state: '',
    zip: '',
    delivery: 'standard',
  });

  return (
    <CView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Shipping Address</Text>
          <TextInput placeholder="Full Name" style={styles.input} value={address.name} onChangeText={v => setAddress(a => ({ ...a, name: v }))} />
          <TextInput placeholder="Address" style={styles.input} value={address.address} onChangeText={v => setAddress(a => ({ ...a, address: v }))} />
          <TextInput placeholder="Phone" style={styles.input} value={address.phone} onChangeText={v => setAddress(a => ({ ...a, phone: v }))} keyboardType="phone-pad" />
          <TextInput placeholder="City" style={styles.input} value={address.city} onChangeText={v => setAddress(a => ({ ...a, city: v }))} />
          <TextInput placeholder="State" style={styles.input} value={address.state} onChangeText={v => setAddress(a => ({ ...a, state: v }))} />
          <TextInput placeholder="Zip Code" style={styles.input} value={address.zip} onChangeText={v => setAddress(a => ({ ...a, zip: v }))} keyboardType="number-pad" />
          <Text style={styles.sectionLabel}>Delivery Method</Text>
          <View style={styles.deliveryRow}>
            <TouchableOpacity
              style={[styles.deliveryBtn, address.delivery === 'standard' && styles.deliveryBtnActive]}
              onPress={() => setAddress(a => ({ ...a, delivery: 'standard' }))}
            >
              <Text style={[styles.deliveryBtnText, address.delivery === 'standard' && styles.deliveryBtnTextActive]}>Standard</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.deliveryBtn, address.delivery === 'expedited' && styles.deliveryBtnActive]}
              onPress={() => setAddress(a => ({ ...a, delivery: 'expedited' }))}
            >
              <Text style={[styles.deliveryBtnText, address.delivery === 'expedited' && styles.deliveryBtnTextActive]}>Expedited</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.continueBtn} onPress={() => navigation.navigate('PaymentMethod')}>
            <Text style={styles.continueBtnText}>Continue to Payment</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </CView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, padding: responsivePadding(16) },
  keyboardContainer: { flex: 1 },
  contentContainer: { paddingBottom: responsivePadding(24) },
  title: { fontSize: responsiveWidth(18), fontWeight: 'bold', color: theme.colors.text, marginBottom: 14 },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.placeholder,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
  sectionLabel: { marginTop: 10, marginBottom: 6, color: theme.colors.text, fontWeight: '600' },
  deliveryRow: { flexDirection: 'row', marginBottom: 18 },
  deliveryBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: 8,
    padding: 12,
    marginRight: 8,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
  },
  deliveryBtnActive: {
    backgroundColor: theme.colors.primary,
  },
  deliveryBtnText: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  deliveryBtnTextActive: {
    color: theme.colors.surface,
  },
  continueBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 10,
  },
  continueBtnText: {
    color: theme.colors.surface,
    fontWeight: 'bold',
    fontSize: responsiveWidth(16),
  },
});
