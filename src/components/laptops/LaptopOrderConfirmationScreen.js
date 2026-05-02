import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  Dimensions,
  Animated,
  Easing,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import CView from '../common/CView';
import { Button, Card, IconButton } from 'react-native-paper';
import FastImage from '@d11/react-native-fast-image';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../../helpers/theme';
import {
  responsiveWidth,
  responsivePadding,
  responsiveRadius,
  responsiveMargin
} from '../../helpers/responsiveStyles';
import { useNavigation } from '@react-navigation/native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { getAllAdminUserIdsWithFcm, sendNotificationToMultipleUsers } from '../../../api/notificationApi';
import { placeLaptopOrder, updateLaptopOrder } from '../../../api/laptopOrderApi';

const { width } = Dimensions.get('window');

export default function LaptopOrderConfirmationScreen({ route, navigation }) {
  const { orderId } = route.params;
  const [adminFinalPrice, setAdminFinalPrice] = useState(null);
  const [waitingForAdmin, setWaitingForAdmin] = useState(true);
  const [orderDoc, setOrderDoc] = useState(null);
  const [loading, setLoading] = useState(false);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Initial animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  // Listen for admin price update
  useEffect(() => {
    if (!orderId) return;
    const unsubscribe = firestore()
      .collection('laptopOrders')
      .doc(orderId)
      .onSnapshot(doc => {
        if (doc.exists) {
          const data = doc.data();
          setOrderDoc(data);
          const finalPrice = Number(data?.pricing?.finalPrice);
          if (data?.pricing?.modifiedByAdmin && finalPrice > 0) {
            setAdminFinalPrice(finalPrice);
            setWaitingForAdmin(false);
            // Success animation
            Animated.parallel([
              Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 600,
                easing: Easing.elastic(1.2),
                useNativeDriver: true,
              }),
              Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
              }),
              Animated.timing(slideAnim, {
                toValue: 0,
                duration: 500,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
              })
            ]).start();
          } else {
            setWaitingForAdmin(true);
          }
        }
      });
    return () => unsubscribe();
  }, [orderId]);

  // All UI state is derived from Firestore listener
  // Show waiting for admin until price is set, then show final price and action buttons

  const handleUserConfirmOrder = async () => {
    if (!orderId || !orderDoc) return;
    setLoading(true);

    try {
      const currentUser = auth().currentUser;
      if (!currentUser) throw new Error('Not authenticated');

      await updateLaptopOrder(orderId, currentUser.uid, { status: 'confirmed' });
      Alert.alert('Order Confirmed', 'Your laptop order has been confirmed.');
      navigation.navigate('BottomTabs', { screen: 'Orders', params: { refresh: true } });
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to confirm order.');
    } finally {
      setLoading(false);
    }
  };

  const handleUserRejectOrder = async () => {
    if (!orderId || !orderDoc) return;
    setLoading(true);

    try {
      const currentUser = auth().currentUser;
      if (!currentUser) throw new Error('Not authenticated');

      await updateLaptopOrder(orderId, currentUser.uid, { status: 'rejected_by_user' });
      Alert.alert('Order Cancelled', 'You have rejected the laptop order.');
      navigation.navigate('BottomTabs', { screen: 'Orders', params: { refresh: true } });
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to cancel order.');
    } finally {
      setLoading(false);
    }
  };

  const renderWaitingState = () => {
    return (
      <View style={confirmationStyles.centerContent}>
        <View style={confirmationStyles.loadingContainer}>
          {/* <ActivityIndicator size={32} color={theme.colors.accent} style={{ marginBottom: 16 }} /> */}
          <MaterialCommunityIcons name="cog" size={64} color={theme.colors.accent} />
          <Text style={confirmationStyles.loadingTitle}>Analyzing Your Laptop</Text>
          <Text style={confirmationStyles.loadingSubtitle}>Our experts are evaluating your device...</Text>
          <View style={confirmationStyles.loadingSteps}>
            <View style={confirmationStyles.stepContainer}>
              <MaterialCommunityIcons name="check-circle" size={20} color={theme.colors.success} />
              <Text style={confirmationStyles.stepText}>Order received</Text>
            </View>
            <View style={confirmationStyles.stepContainer}>
              <ActivityIndicator size={20} color={theme.colors.accent} />
              <Text style={confirmationStyles.stepText}>Expert analysis in progress</Text>
            </View>
            <View style={confirmationStyles.stepContainer}>
              <MaterialCommunityIcons name="clock" size={20} color={theme.colors.textDisabled} />
              <Text style={[confirmationStyles.stepText, { color: theme.colors.textDisabled }]}>Final price calculation</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderAdminFinalPrice = () => (
    <Animated.View style={[
      confirmationStyles.successContainer,
      {
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }, { translateY: slideAnim }]
      }
    ]}>
      <View style={confirmationStyles.successCard}>
        <View style={confirmationStyles.successIcon}>
          <MaterialCommunityIcons name="check-circle" size={80} color={theme.colors.success} />
        </View>
        <Text style={confirmationStyles.successTitle}>Analysis Complete!</Text>
        <Text style={confirmationStyles.successSubtitle}>Your laptop has been professionally evaluated</Text>

        <View style={confirmationStyles.priceCard}>
          <Text style={confirmationStyles.finalPriceLabel}>Final Offer</Text>
          <Text style={confirmationStyles.finalPriceAmount}>₹{adminFinalPrice?.toLocaleString()}</Text>
          <View style={confirmationStyles.validityContainer}>
            <MaterialCommunityIcons name="clock-outline" size={16} color={theme.colors.textDisabled} />
            <Text style={confirmationStyles.validityText}>Valid for 24 hours</Text>
          </View>
        </View>

        <View style={confirmationStyles.benefitsContainer}>
          <View style={confirmationStyles.benefitItem}>
            <MaterialCommunityIcons name="shield-check" size={20} color={theme.colors.success} />
            <Text style={confirmationStyles.benefitText}>Verified evaluation</Text>
          </View>
          <View style={confirmationStyles.benefitItem}>
            <MaterialCommunityIcons name="truck-fast" size={20} color={theme.colors.info} />
            <Text style={confirmationStyles.benefitText}>Free pickup</Text>
          </View>
          <View style={confirmationStyles.benefitItem}>
            <MaterialCommunityIcons name="cash" size={20} color={theme.colors.warning} />
            <Text style={confirmationStyles.benefitText}>Instant payment</Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 16 }}>Processing...</Text>
      </View>
    );
  }

  return (
    <CView edges={['top', 'bottom']} style={confirmationStyles.container} statusBarStyle="light-content" backgroundColor={theme.colors.primary} scroll={false}>
      {/* Header */}
      <View style={confirmationStyles.header}>
        <TouchableOpacity
          style={confirmationStyles.backButton}
          onPress={() => (!loading && !orderId) ? navigation.goBack() : null}
          disabled={!!orderId}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={orderId ? theme.colors.textDisabled : theme.colors.textOnPrimary}
          />
        </TouchableOpacity>
        <View style={confirmationStyles.headerContent}>
          <Text style={confirmationStyles.headerTitle}>Order Confirmation</Text>
          {orderId && (
            <Text style={confirmationStyles.headerSubtitle}>Order #{orderId.slice(-6)}</Text>
          )}
        </View>
      </View>
      {/* Content */}
      <View style={confirmationStyles.content}>
        {/* Only show waiting for admin or final price, not review/submit */}
        {!orderId ? null : waitingForAdmin ? renderWaitingState() : renderAdminFinalPrice()}
      </View>
      {/* Footer: Only show action buttons after admin price is set */}
      <View style={confirmationStyles.footer}>
        {!orderId ? null : waitingForAdmin ? (
          <TouchableOpacity
            style={[confirmationStyles.submitButton, confirmationStyles.submitButtonDisabled]}
            disabled
          >
            <ActivityIndicator size={20} color={theme.colors.textDisabled} />
            <Text style={[confirmationStyles.submitButtonText, { color: theme.colors.textDisabled }]}>Analyzing Laptop...</Text>
          </TouchableOpacity>
        ) : (
          <View style={confirmationStyles.actionButtonContainer}>
            <TouchableOpacity
              style={[confirmationStyles.actionButton, confirmationStyles.confirmButton]}
              onPress={handleUserConfirmOrder}
              disabled={loading}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="check" size={20} color={theme.colors.textOnSuccess} />
              <Text style={confirmationStyles.confirmButtonText}>Accept Offer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[confirmationStyles.actionButton, confirmationStyles.rejectButton]}
              onPress={handleUserRejectOrder}
              disabled={loading}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="close" size={20} color={theme.colors.primary} />
              <Text style={confirmationStyles.rejectButtonText}>Decline</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </CView>
  );
}

const confirmationStyles = {
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    // paddingVertical: responsivePadding(16),
    paddingHorizontal: responsivePadding(16),
    backgroundColor: theme.colors.primary,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.backButton,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveMargin(16),
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: responsiveWidth(18),
    fontWeight: '700',
    color: theme.colors.textOnPrimary,
  },
  headerSubtitle: {
    fontSize: responsiveWidth(14),
    color: theme.colors.accent,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  reviewContainer: {
    flex: 1,
    paddingHorizontal: responsivePadding(16),
  },
  scrollContent: {
    paddingVertical: responsivePadding(16),
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: responsiveRadius(12),
    marginBottom: responsiveMargin(16),
    padding: responsivePadding(16),
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveMargin(16),
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveMargin(12),
  },
  sectionTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  modelContainer: {
    alignItems: 'center',
    marginBottom: responsiveMargin(16),
  },
  modelText: {
    fontSize: responsiveWidth(18),
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginVertical: responsiveMargin(12),
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsivePadding(6),
  },
  specKey: {
    fontSize: responsiveWidth(14),
    fontWeight: '600',
    color: theme.colors.textSecondary,
    flex: 1,
  },
  specValue: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  defectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsivePadding(6),
  },
  defectText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    marginLeft: 8,
    flex: 1,
  },
  noDefectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsivePadding(6),
  },
  noDefectText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.success,
    marginLeft: 8,
    fontWeight: '500',
  },
  answerRow: {
    paddingVertical: responsivePadding(6),
  },
  answerKey: {
    fontSize: responsiveWidth(14),
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  answerValue: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    fontWeight: '500',
  },
  imageScroll: {
    marginTop: 8,
  },
  imageContainer: {
    marginRight: responsiveMargin(12),
  },
  imageThumb: {
    width: 100,
    height: 100,
    borderRadius: responsiveRadius(8),
    backgroundColor: theme.colors.background,
  },
  noImageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsivePadding(24),
    width: width - 64,
  },
  noImageText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textDisabled,
    marginTop: 8,
  },
  priceContainer: {
    alignItems: 'center',
  },
  priceText: {
    fontSize: responsiveWidth(24),
    fontWeight: '700',
    color: theme.colors.success,
    marginBottom: 8,
  },
  priceNote: {
    fontSize: responsiveWidth(12),
    color: theme.colors.textDisabled,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsivePadding(32),
  },
  loadingContainer: {
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: responsiveRadius(16),
    padding: responsivePadding(32),
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  loadingTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: responsiveMargin(16),
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textDisabled,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: responsiveMargin(24),
  },
  loadingSteps: {
    alignSelf: 'stretch',
    gap: 12,
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    fontWeight: '500',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsivePadding(20),
  },
  successCard: {
    backgroundColor: theme.colors.card,
    borderRadius: responsiveRadius(16),
    padding: responsivePadding(32),
    alignItems: 'center',
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    width: '100%',
  },
  successIcon: {
    marginBottom: responsiveMargin(16),
  },
  successTitle: {
    fontSize: responsiveWidth(22),
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textDisabled,
    textAlign: 'center',
    marginBottom: responsiveMargin(24),
  },
  priceCard: {
    backgroundColor: theme.colors.background,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(20),
    alignItems: 'center',
    width: '100%',
    marginBottom: responsiveMargin(24),
  },
  finalPriceLabel: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textDisabled,
    fontWeight: '600',
    marginBottom: 8,
  },
  finalPriceAmount: {
    fontSize: responsiveWidth(32),
    fontWeight: '700',
    color: theme.colors.success,
    marginBottom: 8,
  },
  validityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  validityText: {
    fontSize: responsiveWidth(12),
    color: theme.colors.textDisabled,
  },
  benefitsContainer: {
    alignSelf: 'stretch',
    gap: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  benefitText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(20),
    backgroundColor: theme.colors.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
    paddingVertical: responsivePadding(16),
    borderRadius: responsiveRadius(8),
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  submitButtonDisabled: {
    backgroundColor: theme.colors.disabled,
    elevation: 0,
  },
  submitButtonText: {
    color: theme.colors.textOnAccent,
    fontSize: responsiveWidth(16),
    fontWeight: '700',
    marginLeft: 8,
  },
  actionButtonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsivePadding(16),
    borderRadius: responsiveRadius(8),
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  confirmButton: {
    backgroundColor: theme.colors.success,
  },
  confirmButtonText: {
    color: theme.colors.textOnSuccess,
    fontSize: responsiveWidth(16),
    fontWeight: '700',
    marginLeft: 8,
  },
  rejectButton: {
    backgroundColor: theme.colors.card,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  rejectButtonText: {
    color: theme.colors.primary,
    fontSize: responsiveWidth(16),
    fontWeight: '700',
    marginLeft: 8,
  },
};