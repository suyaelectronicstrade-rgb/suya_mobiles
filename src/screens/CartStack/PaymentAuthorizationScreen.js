import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding } from '../../helpers/responsiveStyles';
import CView from '../../components/common/CView';

export default function PaymentAuthorizationScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const method = route.params?.method || 'card';
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '' });
  const [upi, setUpi] = useState('');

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
          <Text style={styles.title}>Payment Authorization</Text>
          {method === 'card' && (
            <>
              <TextInput placeholder="Card Number" style={styles.input} value={card.number} onChangeText={v => setCard(c => ({ ...c, number: v }))} keyboardType="number-pad" />
              <TextInput placeholder="Expiry (MM/YY)" style={styles.input} value={card.expiry} onChangeText={v => setCard(c => ({ ...c, expiry: v }))} />
              <TextInput placeholder="CVV" style={styles.input} value={card.cvv} onChangeText={v => setCard(c => ({ ...c, cvv: v }))} secureTextEntry />
            </>
          )}
          {method === 'upi' && (
            <TextInput placeholder="Enter UPI ID" style={styles.input} value={upi} onChangeText={setUpi} />
          )}
          <TouchableOpacity style={styles.payBtn} onPress={() => navigation.navigate('OrderSummary')}>
            <Text style={styles.payBtnText}>Authorize Payment</Text>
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
  payBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 10,
  },
  payBtnText: {
    color: theme.colors.surface,
    fontWeight: 'bold',
    fontSize: responsiveWidth(16),
  },
});
