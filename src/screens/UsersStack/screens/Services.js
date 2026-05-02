import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'
import theme from '../../../helpers/theme'
import { useNavigation } from '@react-navigation/native';
import { responsiveMargin, responsivePadding, responsiveWidth } from '../../../helpers/responsiveStyles'
import NoData from '../../../components/NoData';
import CView from '../../../components/common/CView';

const Services = () => {
  const navigation = useNavigation();
  return (
    <CView edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('DrawerStack')} 
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Services</Text>
      </View>
      <View style={styles.centerContainer}>
        <NoData icon='database-off' message='No Services found' />
      </View>
    </CView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 8,
  },
  header: {
    padding: responsivePadding(16),
    backgroundColor: theme.colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  backButton: {
    marginRight: responsiveMargin(16),
  },
  headerTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: 'bold',
  },
  listContent: {
    padding: responsivePadding(8),
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: responsivePadding(8),
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

});

export default Services