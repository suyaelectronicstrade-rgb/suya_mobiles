import React, { useState, useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Dimensions } from 'react-native';
import LoginScreen from '../AuthScreens/LoginScreen';
import PrivacyPolicy from '../../others/PrivacyPolicy';
import TermsandConditions from '../../others/TermsandConditions';
import SplashScreen from '../SplashScreen';
import MobileDetails from '../UsersStack/screens/MobileDetails';
import AdminsBottomTab from '../AdminStack/bottomTabs/AdminsBottomTab';
import BottomTabs from '../UsersStack/bottomTabs/BottomTabs';
import DashboardDrawer from '../UsersStack/bottomTabs/DashboardDrawer';
import UserManagement from '../AdminStack/screens/UserManagement';
import Services from '../UsersStack/screens/Services';
import Notification from '../UsersStack/screens/Notification';
import Orders from '../UsersStack/screens/Orders';
import Favorite from '../UsersStack/screens/Favorite';
import Help from '../UsersStack/screens/Help';
import Dashboard from '../UsersStack/screens/Dashboard';
import SearchScreen from '../UsersStack/screens/SearchScreen';
import AdminNotification from '../AdminStack/screens/AdminNotification';
import AddProductScreen from '../AdminStack/screens/AddProductScreen';
import ProductFormScreen from '../AdminStack/screens/ProductForm';
import MobileModelsScreen from '../AdminStack/screens/MobileModelsScreen';
import CartScreen from '../CartStack/CartScreen';
import ShippingInfoScreen from '../CartStack/ShippingInfoScreen';
import PaymentMethodScreen from '../CartStack/PaymentMethodScreen';
import PaymentAuthorizationScreen from '../CartStack/PaymentAuthorizationScreen';
import OrderSummaryScreen from '../CartStack/OrderSummaryScreen';
import PaymentSuccessScreen from '../CartStack/PaymentSuccessScreen';
import PaymentFailureScreen from '../CartStack/PaymentFailureScreen';
import ThankYouScreen from '../CartStack/ThankYouScreen';
import MostSelling from '../UsersStack/screens/MostSelling';
import TodayDeals from '../UsersStack/screens/TodayDeals';
import AddressScreen from '../../components/AddressScreen';
import OrderDetails from '../UsersStack/screens/OrderDetails';
import FAQScreen from '../../components/FAQScreen';
import MobileModelsCard from '../UsersStack/screens/MobileModelsCard';
import ModelDetailsScreen from '../UsersStack/screens/ModelDetailsScreen';
import DiagnosticScreen from '../UsersStack/screens/DiagnosticScreen';
import PriceEstimationScreen from '../UsersStack/screens/PriceEstimationScreen';
import OrderConfirmationScreen from '../UsersStack/screens/OrderConfirmationScreen';
import HomeScreen from '../UsersStack/bottomTabs/HomeScreen';
import SelectBrandScreen from '../../components/laptops/SelectBrandScreen';
import SelectModelScreen from '../../components/laptops/SelectModelScreen';
import ModelSpecsScreen from '../../components/laptops/ModelSpecsScreen';
import DefectsScreen from '../../components/laptops/DefectsScreen';
import BuyerQuestionsScreen from '../../components/laptops/BuyerQuestionsScreen';
import FinalValueScreen from '../../components/laptops/FinalValueScreen';
import DeviceImageUploadScreen from '../../components/laptops/DeviceImageUploadScreen';
import LaptopOrderConfirmationScreen from '../../components/laptops/LaptopOrderConfirmationScreen';
import LaptopOrderReviewScreen from '../../components/laptops/LaptopOrderReviewScreen';
import MobileOrderDetailsScreen from '../AdminStack/screens/MobileOrderDetailsScreen';
import LaptopOrderDetailsScreen from '../AdminStack/screens/LaptopOrderDetailsScreen';
import AdminRulesScreen from '../AdminStack/screens/AdminRulesScreen';
import TestNotification from '../../components/TestNotification';
import StoreIdCheckModal from '../../components/StoreIdCheckModal';
import { getCurrentUser, checkUserStoreId, loadStoreIds } from '../../../api/authApi';
import { Alert, ToastAndroid } from 'react-native';
import { AUTH_TOKEN, USER_ROLE } from '../../localStorage/keys';
import AsyncStorage from '@react-native-async-storage/async-storage';
import auth from '@react-native-firebase/auth';
import notificationService from '../../services/NotificationService';
import { logout } from '../../redux/authSlice';
import { useNavigation } from '@react-navigation/native';
import theme from '../../helpers/theme';
import TabletOrderDetailsScreen from '../AdminStack/screens/TabletOrderDetailsScreen';

const Stack = createNativeStackNavigator();
const { width, height } = Dimensions.get('window');

const AppStack = () => {
  const { isLoggedIn, role, isInitialized } = useSelector((state) => state.auth);
  const [showStoreIdCheck, setShowStoreIdCheck] = useState(false);
  const [isCheckingStoreId, setIsCheckingStoreId] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState('');
  const dispatch = useDispatch();
  const navigation = useNavigation();

  useEffect(() => {
    if (isLoggedIn && (role === 'admin' || role === 'subadmin')) {
      checkStoreId();
    }
  }, [isLoggedIn, role]);

  const confirmLogout = async () => {
    try {
      await notificationService.cleanup();
      await auth().signOut();
      await AsyncStorage.multiRemove([AUTH_TOKEN, USER_ROLE]);
      dispatch(logout());
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
      ToastAndroid.show('Logged out successfully.', ToastAndroid.SHORT);
    } catch (error) {
      console.error('Error during logout:', error);
      ToastAndroid.show('Failed to logout. Please try again.', ToastAndroid.SHORT);
    }
  };

  const showLogoutAlert = (message) => {
    setLogoutMessage(message);
    setShowLogoutModal(true);
  };

  const checkStoreId = async () => {
    try {
      setIsCheckingStoreId(true);
      const { user } = await getCurrentUser();
      
      // Check if admin/subadmin user has a store ID assigned and verified
      const hasStoreId = await checkUserStoreId(user.uid);
      if (!hasStoreId) {
        if (!user.storeId) {
          // Show error message for no store ID assigned and logout the user
          showLogoutAlert('No store ID assigned. You will be logged out. Please contact administrator.');
        } else {
          // Has store ID but not verified, show verification modal
          setShowStoreIdCheck(true);
        }
        return;
      }
      
      // If user has store ID, verify it exists in the database
      if (user.storeId) {
        try {
          const storeIds = await loadStoreIds();
          const storeIdExists = Object.values(storeIds).includes(user.storeId);
          
          if (!storeIdExists) {
            // Store ID doesn't exist in database, logout the user
            showLogoutAlert('Your assigned store ID no longer exists in the system. You will be logged out. Please contact administrator.');
            return;
          }
        } catch (error) {
          console.error('Error verifying store ID in database:', error);
          // If there's an error checking store IDs, logout for security
          showLogoutAlert('Failed to verify your store ID. You will be logged out.');
          return;
        }
      }
      
      // User has store ID and it's verified, no need to show modal
      setIsCheckingStoreId(false);
    } catch (error) {
      console.error('Error checking store ID:', error);
      // If there's an error checking store ID, logout the user for security
      showLogoutAlert('Failed to verify your account. You will be logged out.');
    }
  };

  const handleStoreIdCheckComplete = () => {
    setShowStoreIdCheck(false);
    setIsCheckingStoreId(false);
  };

  // Show loading only during initial app load, not during store ID check
  if (!isInitialized) {
    return (
      <SplashScreen />
    );
  }

  return (
    <>
      <Stack.Navigator
        initialRouteName={isLoggedIn ? ((role === 'admin' || role === 'subadmin') ? 'AdminsBottomTab' : 'BottomTabs') : 'Login'}
        screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} options={{ gestureEnabled: false }} />
        <Stack.Screen name="AdminsBottomTab" component={AdminsBottomTab} />
        <Stack.Screen name="BottomTabs" component={BottomTabs} />
        <Stack.Screen name="HomeScreen" component={HomeScreen} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} options={{ headerShown: true }} />
        <Stack.Screen name="TermsandConditions" component={TermsandConditions} options={{ headerShown: true }} />
        <Stack.Screen name="UserManagement" component={UserManagement} options={{ headerShown: false }} />
        <Stack.Screen name="Services" component={Services} options={{ title: 'Services', headerShown: true }} />
        <Stack.Screen name="Notification" component={Notification} options={{ title: 'Notification' }} />
        <Stack.Screen name="Orders" component={Orders} options={{ title: 'Orders' }} />
        <Stack.Screen name="Favorite" component={Favorite} options={{ title: 'Favorite' }} />
        <Stack.Screen name="Help" component={Help} options={{ title: 'Help' }} />
        <Stack.Screen name="Dashboard" component={Dashboard} options={{ headerShown: false }} />
        <Stack.Screen name="MobileDetails" component={MobileDetails} options={{ title: 'Mobile Details' }} />
        <Stack.Screen name="SearchScreen" component={SearchScreen} options={{ title: 'Search' }} />
        <Stack.Screen name="AdminNotification" component={AdminNotification} options={{ title: 'AdminNotification' }} />
        <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'AddProduct' }} />
        <Stack.Screen name="ProductForm" component={ProductFormScreen} />
        <Stack.Screen name="MobileModels" component={MobileModelsScreen} />
        <Stack.Screen name="MobileModelsCard" component={MobileModelsCard} />
        <Stack.Screen name="ModelDetailsScreen" component={ModelDetailsScreen} />
        <Stack.Screen name="DiagnosticScreen" component={DiagnosticScreen} />
        <Stack.Screen name="PriceEstimationScreen" component={PriceEstimationScreen} />
        <Stack.Screen name="Cart" component={CartScreen} options={{ title: 'Cart' }} />
        <Stack.Screen name="ShippingInfo" component={ShippingInfoScreen} options={{ title: 'Shipping Information' }} />
        <Stack.Screen name="PaymentMethod" component={PaymentMethodScreen} options={{ title: 'Payment Method' }} />
        <Stack.Screen name="PaymentAuthorization" component={PaymentAuthorizationScreen} options={{ title: 'Payment Authorization' }} />
        <Stack.Screen name="OrderSummary" component={OrderSummaryScreen} options={{ title: 'Order Summary' }} />
        <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} options={{ title: 'Payment Success', headerShown: false }} />
        <Stack.Screen name="PaymentFailure" component={PaymentFailureScreen} options={{ title: 'Payment Failed', headerShown: false }} />
        <Stack.Screen name="ThankYou" component={ThankYouScreen} options={{ title: 'Thank You', headerShown: false }} />
        <Stack.Screen name="MostSelling" component={MostSelling} options={{ title: 'Most Selling' }} />
        <Stack.Screen name="TodayDeals" component={TodayDeals} options={{ title: 'Today Deals' }} />
        <Stack.Screen name="AddressScreen" component={AddressScreen} options={{ title: 'Address' }} />
        <Stack.Screen name="OrderDetails" component={OrderDetails} options={{ title: 'OrderDetails' }} />
        <Stack.Screen name="FAQScreen" component={FAQScreen} options={{ title: 'FAQScreen' }} />
        <Stack.Screen name="SelectBrandScreen" component={SelectBrandScreen} />
        <Stack.Screen name="SelectModelScreen" component={SelectModelScreen} />
        <Stack.Screen name="ModelSpecsScreen" component={ModelSpecsScreen} />
        <Stack.Screen name="DeviceImageUploadScreen" component={DeviceImageUploadScreen} />
        <Stack.Screen name="DefectsScreen" component={DefectsScreen} />
        <Stack.Screen name="BuyerQuestionsScreen" component={BuyerQuestionsScreen} />
        <Stack.Screen name="FinalValueScreen" component={FinalValueScreen} />
        <Stack.Screen name="LaptopOrderConfirmationScreen" component={LaptopOrderConfirmationScreen} />
        <Stack.Screen name="LaptopOrderReviewScreen" component={LaptopOrderReviewScreen} />
        <Stack.Screen name="TabletOrderDetailsScreen" component={TabletOrderDetailsScreen} options={{ title: 'Order Details', headerShown: false }} />
        <Stack.Screen name="MobileOrderDetailsScreen" component={MobileOrderDetailsScreen} options={{ title: 'Order Details', headerShown: false }} />
        <Stack.Screen name="LaptopOrderDetailsScreen" component={LaptopOrderDetailsScreen} options={{ title: 'Order Details', headerShown: false }} />
        <Stack.Screen name="OrderConfirmation" component={OrderConfirmationScreen} options={{ presentation: 'modal', headerShown: false, animation: 'slide_from_bottom' }} />
        <Stack.Screen name="TestNotification" component={TestNotification} options={{ title: 'Test Notification' }} />
        <Stack.Screen name="AdminRules" component={AdminRulesScreen} options={{ title: 'Admin Rules' }} />
      </Stack.Navigator>

      {/* Store ID Check Modal for Admin/Subadmin users */}
      <StoreIdCheckModal 
        visible={showStoreIdCheck} 
        onComplete={handleStoreIdCheckComplete}
      />

      {/* Logout Modal */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Authentication Required</Text>
            </View>
            <View style={styles.modalContent}>
              <Text style={styles.modalMessage}>{logoutMessage}</Text>
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={() => {
                  setShowLogoutModal(false);
                  confirmLogout();
                }}
              >
                <Text style={styles.confirmButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 24,
    margin: 20,
    width: width - 40,
    maxWidth: 500,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
  },
  modalContent: {
    marginBottom: 24,
  },
  modalMessage: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  modalActions: {
    alignItems: 'center',
  },
  confirmButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
  },
  confirmButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default AppStack;
