import { useNavigation } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding } from '../../helpers/responsiveStyles';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import CView from '../../components/common/CView';

export default function PaymentSuccessScreen() {
  const navigation = useNavigation();
  const { role } = useSelector((state) => state.auth);
  
  useEffect(() => {
    setTimeout(() => {
      if (role === 'admin' || role === 'subadmin') {
        navigation.replace('AdminsBottomTab');
      } else {
        navigation.replace('BottomTabs');
      }
    }, 3000);
  })

  
  return (
    <CView style={styles.container}>
      <Icon name="check-circle" size={64} color={theme.colors.success} style={{ marginBottom: 18 }} />
      <Text style={styles.title}>Payment Successful!</Text>
      <Text style={styles.info}>Order #123456</Text>
      <Text style={styles.info}>Estimated Delivery: 3-5 days</Text>
    </CView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, alignItems: 'center', justifyContent: 'center', padding: responsivePadding(16) },
  title: { fontSize: responsiveWidth(20), fontWeight: 'bold', color: theme.colors.success, marginBottom: 8 },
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
