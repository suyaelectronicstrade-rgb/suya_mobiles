import React, { useState, useCallback, useRef } from 'react';
import { View, Text, ScrollView, Alert, Dimensions, BackHandler } from 'react-native';
import { Button, Card, IconButton, ActivityIndicator } from 'react-native-paper';
import FastImage from '@d11/react-native-fast-image';
import { styles } from '../../../styles/OrderConfirmation.styles';
import { placeOrder, updateOrder, ORDER_STATUSES } from '../../../../api/orderApi';
import auth from '@react-native-firebase/auth';
import theme from '../../../helpers/theme';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import firestore from '@react-native-firebase/firestore';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CView from '../../../components/common/CView';

const { width } = Dimensions.get('window');

const OrderConfirmationScreen = ({ route }) => {
  const {
    modelName, variant, image, selections,
    defectPercentages, defectDetails,
    modelId, brandId, variantId,
    estimatedPrice,
    deviceImages,
    storeId,
    manualDefectMessage,
    requestAdminReview,
    deviceType
  } = route.params;

  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [finalPrice, setFinalPrice] = useState(null);
  const [waitingForAdmin, setWaitingForAdmin] = useState(true);
  const [priceModified, setPriceModified] = useState(false);
  const [orderDoc, setOrderDoc] = useState(null);

  const [timeoutReached, setTimeoutReached] = useState(false);
  const submitRequestIdRef = useRef(null);
  const submissionInFlightRef = useRef(false);
  const hasAutoSubmittedRef = useRef(false);

  const navigation = useNavigation();

  const getDeviceLabel = () => deviceType === 'tablet' ? 'Tablet' : 'Mobile';
  const deviceLabel = getDeviceLabel();

  // Navigation guard
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (orderId && !orderDoc?.pricing?.modifiedByAdmin) {
          Alert.alert(
            'Processing Order',
            'Please wait for the analysis to complete before leaving.',
            [{ text: 'Stay Here', style: 'cancel' }]
          );
          return true;
        }
        return false;
      };

      const unsubscribe = navigation.addListener('beforeRemove', (e) => {
        if (orderId && !orderDoc?.pricing?.modifiedByAdmin) {
          e.preventDefault();
          onBackPress();
        }
      });

      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        if (orderId && !orderDoc?.pricing?.modifiedByAdmin) {
          // Explicitly block hardware back button on Android
          return true;
        }
        return false;
      });

      return () => {
        unsubscribe();
        backHandler.remove();
      };
    }, [orderId, orderDoc, navigation])
  );

  // Subscribe to order updates
  React.useEffect(() => {
    if (!orderId) return;
    const collectionName = deviceType === 'tablet' ? 'tabletorders' : 'orders';
    const unsubscribe = firestore()
      .collection(collectionName)
      .doc(orderId)
      .onSnapshot(doc => {
        if (doc.exists) {
          const data = doc.data();
          setOrderDoc(data);
          if (data?.pricing?.modifiedByAdmin) {
            setFinalPrice(data.pricing.finalPrice);
            setWaitingForAdmin(false);
            setPriceModified(true);
          } else {
            setWaitingForAdmin(true);
            setPriceModified(false);
          }
        }
      });
    return () => unsubscribe();
  }, [orderId, deviceType]);

  // Timeout handler
  React.useEffect(() => {
    if (waitingForAdmin && orderId) {
      const timer = setTimeout(() => setTimeoutReached(true), 180000);
      return () => clearTimeout(timer);
    }
    setTimeoutReached(false);
  }, [waitingForAdmin, orderId]);

  const handleConfirmOrder = useCallback(async () => {
    if (loading || orderId || submissionInFlightRef.current) return;
    submissionInFlightRef.current = true;
    setLoading(true);
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) throw new Error('Not logged in');

      if (!submitRequestIdRef.current) {
        submitRequestIdRef.current = `${currentUser.uid}_${Date.now()}`;
      }

      const orderData = {
        userId: currentUser.uid,
        modelId, brandId, variantId,
        modelName, variant, image,
        storeId, phoneNumber: currentUser.phoneNumber || '',
        deviceType,
        defectDetails: {
          selections, defectPercentages,
          summary: defectDetails.defectsSummary,
          statistics: defectDetails.totalDefects,
          deductions: defectDetails.totalDeduction,
          bonuses: defectDetails.totalBonus,
          finalPrice: defectDetails.finalPrice
        },
        estimatedPrice,
        deviceImages,
        manualDefectMessage,
        clientRequestId: submitRequestIdRef.current,
        status: requestAdminReview ? ORDER_STATUSES.PENDING : ORDER_STATUSES.CONFIRMED,
        modifiedByAdmin: !requestAdminReview
      };

      const order = await placeOrder(orderData);
      if (order) setOrderId(order.id);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Order Failed', error.message);
    } finally {
      submissionInFlightRef.current = false;
      setLoading(false);
    }
  }, [route.params]);

  React.useEffect(() => {
    if (hasAutoSubmittedRef.current || orderId) return;
    hasAutoSubmittedRef.current = true;
    handleConfirmOrder();
  }, [handleConfirmOrder]);

  const handleUserConfirmOrder = async () => {
    if (!orderId) return;
    setLoading(true);
    try {
      await updateOrder(orderId, auth().currentUser.uid, { status: ORDER_STATUSES.CONFIRMED }, deviceType);
      navigation.navigate('BottomTabs', { screen: 'Orders', params: { refresh: true } });
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUserRejectOrder = async () => {
    if (!orderId) return;
    setLoading(true);
    try {
      await updateOrder(orderId, auth().currentUser.uid, { status: ORDER_STATUSES.REJECTED_BY_USER }, deviceType);
      navigation.navigate('BottomTabs', { screen: 'Orders', params: { refresh: true } });
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => Math.round(Number(price || 0)).toLocaleString('en-IN');

  const LoadingAnalysis = () => (
    <View style={styles.loadingContainer}>
      <View style={styles.loadingContent}>
        <View style={styles.iconWrapper}>
          <MaterialCommunityIcons name="clock-check-outline" size={48} color={theme.colors.primary} />
        </View>
        <View style={styles.loadingTextContainer}>
          <Text style={styles.loadingTitle}>Expert Quote in Progress</Text>
          <Text style={styles.loadingSubtitle}>Our team is confirming your device value. This usually takes just a few moments.</Text>
        </View>
        {!requestAdminReview && (
          <View style={styles.directProcessingContainer}>
            <ActivityIndicator size="small" color={theme.colors.success} />
            <Text style={styles.directProcessingText}>Securing your offer...</Text>
          </View>
        )}
        {timeoutReached && (
          <View style={styles.timeoutContainer}>
            <Text style={styles.timeoutText}>Still working on it... thank you for your patience!</Text>
          </View>
        )}
      </View>
    </View>
  );

  const SuccessResult = () => (
    <View style={styles.successContainer}>
      <View style={styles.successIcon}>
        <MaterialCommunityIcons name="check-decagram" size={72} color={theme.colors.success} />
      </View>
      <Text style={styles.successTitle}>Official Offer Ready</Text>
      <Text style={styles.successSubtitle}>Available for immediate pickup</Text>
      <View style={styles.priceContainer}>
        <Text style={styles.priceLabel}>Verified Price</Text>
        <Text style={styles.finalPrice}>₹{formatPrice(finalPrice)}</Text>
      </View>
    </View>
  );

  return (
    <CView edges={['bottom', 'top']} style={styles.container}>
      <View style={styles.header}>
        {(!orderId || orderDoc?.pricing?.modifiedByAdmin) ? (
          <IconButton
            icon="chevron-left"
            onPress={() => !loading && navigation.goBack()}
            disabled={loading}
          />
        ) : (
          <View style={{ width: 48 }} /> // Spacing when back is hidden
        )}
        <Text style={styles.headerTitle}>{deviceLabel} Confirmation</Text>
        {orderId && !orderDoc?.pricing?.modifiedByAdmin && (
          <View style={styles.processingIndicator}>
            <Text style={styles.processingText}>Analyzing</Text>
          </View>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.deviceCard}>
          <View style={styles.deviceImageContainer}>
            <FastImage source={{ uri: image }} style={styles.deviceImage} />
          </View>
          <Text style={styles.modelName}>{modelName}</Text>
          {!orderId ? (
            <View style={{ marginTop: 24, alignItems: 'center' }}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text style={{ marginTop: 8, fontSize: 12, color: theme.colors.primary }}>Preparing analysis...</Text>
            </View>
          ) :
           waitingForAdmin && requestAdminReview ? <LoadingAnalysis /> : <SuccessResult />}
        </View>

        <View style={styles.termsCard}>
          <View style={styles.termsHeader}>
            <Text style={styles.termsTitle}>Important Information</Text>
          </View>
          <View style={styles.termsList}>
            <View style={styles.termItem}>
              <MaterialCommunityIcons name="shield-check-outline" size={18} color={theme.colors.success} />
              <Text style={styles.termText}>Guaranteed Price for 24 hours</Text>
            </View>
            <View style={styles.termItem}>
              <MaterialCommunityIcons name="map-marker-outline" size={18} color={theme.colors.primary} />
              <Text style={styles.termText}>Redeem at selected store</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {!orderId ? (
          <Button mode="contained" loading disabled style={styles.confirmButton}>
            Initializing...
          </Button>
        ) : waitingForAdmin ? (
          <Button mode="contained" disabled style={styles.waitingButton}>
            Expert Reviewing...
          </Button>
        ) : (
          <>
            <Button mode="contained" onPress={handleUserConfirmOrder} style={styles.confirmButton} labelStyle={styles.confirmButtonLabel}>
              Accept & Place Order
            </Button>
            <Button mode="outlined" onPress={handleUserRejectOrder} style={styles.cancelButton} labelStyle={styles.cancelButtonLabel}>
              Cancel Order
            </Button>
          </>
        )}
      </View>
    </CView>
  );
};

export default OrderConfirmationScreen;
