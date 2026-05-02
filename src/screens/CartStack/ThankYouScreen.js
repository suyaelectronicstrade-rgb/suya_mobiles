import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding } from '../../helpers/responsiveStyles';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import CView from '../../components/common/CView';

export default function ThankYouScreen() {
  const navigation = useNavigation();
  return (
    <CView style={styles.container}>
      <Icon name="check-decagram" size={64} color={theme.colors.primary} style={{ marginBottom: 18 }} />
      <Text style={styles.title}>Thank You!</Text>
      <Text style={styles.info}>Your order is confirmed.</Text>
      <Text style={styles.info}>Order ID: 123456</Text>
      <Text style={styles.info}>Tracking #: 78910</Text>
      <TouchableOpacity style={styles.actionBtn} onPress={() => {}}>
        <Text style={styles.actionBtnText}>Rate Product</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.actionBtn} onPress={() => {}}>
        <Text style={styles.actionBtnText}>Share Feedback</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('BottomTabs')}>
        <Text style={styles.actionBtnText}>Continue Shopping</Text>
      </TouchableOpacity>
    </CView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, alignItems: 'center', justifyContent: 'center', padding: responsivePadding(16) },
  title: { fontSize: responsiveWidth(20), fontWeight: 'bold', color: theme.colors.primary, marginBottom: 8 },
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
