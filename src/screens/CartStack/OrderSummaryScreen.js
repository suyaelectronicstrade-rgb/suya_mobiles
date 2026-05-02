import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Ionicons from 'react-native-vector-icons/Ionicons';
import auth from '@react-native-firebase/auth';
import RazorpayCheckout from 'react-native-razorpay';
import theme from '../../helpers/theme';
import CView from '../../components/common/CView';
import { useSelector, useDispatch } from 'react-redux';
import { styles } from './OrderSummaryScreen.styles';

export default function OrderSummaryScreen() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const orderDetails = useSelector((state) => state.auth.orderDetails);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('COD'); // Default to COD
  const [processing, setProcessing] = useState(false);
  const user = auth().currentUser;


  const handleConfirmOrder = async () => {
    // Here you can add API call to submit the order
    if (selectedPaymentMethod === 'COD') {
      navigation.navigate('PaymentSuccess');
    } else {
      // For prepaid payment, call Razorpay integration
      try {
        setProcessing(true); // Make sure you have this state defined with useState

        // Format price properly (multiply by 100 to convert to paise)
        const amount = parseInt(Number(orderDetails.total) * 100);

        // Create a Razorpay order
        const functionUrl = 'https://us-central1-mobifix-4a6b9.cloudfunctions.net/createRazorpayOrder';

        // console.log('Creating Razorpay order:', { amount });

        const response = await fetch(functionUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount,
            userId: user.uid, // Make sure user object is accessible in this component
            productInfo: orderDetails.items.map(item => `${item.brandName} ${item.modelName}`).join(', ')
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Error response:', errorText);
          throw new Error(`Server responded with status: ${response.status}`);
        }

        const orderData = await response.json();
        // console.log('Order created successfully:', orderData);

        // Open Razorpay checkout
        const options = {
          description: `Order #${orderData.orderId}`,
          image: orderDetails.items[0].imageUrl, // Use first product image or your app logo
          currency: 'INR',
          key: orderData.keyId,
          amount: amount,
          name: 'MobiFix',
          order_id: orderData.orderId,
          prefill: {
            email: user?.email || '',
            contact: user?.phoneNumber || orderDetails.address?.mobile || '',
            name: user?.displayName || orderDetails.address?.name || ''
          },
          theme: { color: theme.colors.primary }
        };

        RazorpayCheckout.open(options)
          .then(async (data) => {
            // Handle success
            // console.log('Payment successful:', data);

            // Verify payment with your backend
            const verifyUrl = 'https://us-central1-mobifix-4a6b9.cloudfunctions.net/verifyRazorpayPayment';
            const verifyResponse = await fetch(verifyUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_payment_id: data.razorpay_payment_id,
                razorpay_order_id: data.razorpay_order_id,
                razorpay_signature: data.razorpay_signature
              }),
            });

            const verifyResult = await verifyResponse.json();

            if (verifyResult.success) {
              // Payment verification successful
              navigation.replace('PaymentSuccess');

              // Optionally update inventory for each item
              for (const item of orderDetails.items) {
                if (item.id && item.availabel_count > 0) {
                  await firestore()
                    .collection('mobiles')
                    .doc(item.id)
                    .update({
                      availabel_count: firestore.FieldValue.increment(-item.quantity)
                    });
                }
              }
            } else {
              Alert.alert("Verification Failed", "Payment was made but verification failed. Our team will contact you shortly.");
            }
          })
          .catch((error) => {
            // Handle failure
            console.error('Payment failed:', error);
            Alert.alert("Payment Failed", "Your payment was not processed. Please try again.");
          })
          .finally(() => {
            setProcessing(false);
          });

      } catch (error) {
        console.error('Payment initiation error:', error);
        Alert.alert("Error", "Failed to initiate payment. Please try again.");
        setProcessing(false);
      }
    }
  };

  const handleChangeAddress = () => {
    navigation.navigate('AddressScreen');
  };

  const handleChangePaymentMethod = () => {
    navigation.navigate('PaymentMethodSelection', {
      onSelect: (method) => setSelectedPaymentMethod(method),
      selectedMethod: selectedPaymentMethod
    });
  };

  return (
    <CView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Review your order</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {/* Delivery Address Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="location-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.sectionLabel}>Shipping to</Text>
          </View>

          {orderDetails.address ? (
            <View style={styles.addressBox}>
              <View style={styles.addressContent}>
                <Text style={styles.addressName}>{orderDetails.address.name}</Text>
                <Text style={styles.addressText}>{orderDetails.address.addressLine1}</Text>
                {orderDetails.address.addressLine2 && (
                  <Text style={styles.addressText}>{orderDetails.address.addressLine2}</Text>
                )}
                <Text style={styles.addressText}>
                  {orderDetails.address.city}, {orderDetails.address.state} - {orderDetails.address.pincode}
                </Text>
                <Text style={styles.addressPhone}>Mobile: {orderDetails.address.mobile}</Text>
              </View>
              <TouchableOpacity style={styles.changeButton} onPress={handleChangeAddress}>
                <Text style={styles.changeButtonText}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.addAddressButton} onPress={handleChangeAddress}>
              <Text style={styles.addAddressText}>+ Add delivery address</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Delivery Date */}
        <View style={styles.deliverySection}>
          <Ionicons name="time-outline" size={20} color={theme.colors.success} />
          <View style={styles.deliveryInfo}>
            <Text style={styles.deliveryDate}>Estimated delivery: 3-5 business days</Text>
            <Text style={styles.freeDelivery}>
              {orderDetails.shipping === 0 ? 'FREE Delivery' : `₹${orderDetails.shipping} Delivery Fee`}
            </Text>
          </View>
        </View>

        {/* Products Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="cart-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.sectionLabel}>Items in your order</Text>
          </View>

          {orderDetails.items?.map(item => (
            <View key={item.cartItemId} style={styles.itemRow}>
              <FastImage
                source={{ uri: item.imageUrl, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
                style={styles.productImage}
              />
              <View style={styles.itemInfo}>
                <Text numberOfLines={2} style={styles.itemName}>
                  {item.brandName} {item.modelName}
                </Text>
                <Text style={styles.itemVariant}>
                  {item.variant.ram} • {item.variant.storage} • {item.variant.condition}
                  {item.variant.color ? ` • ${item.variant.color}` : ''}
                </Text>
                <View style={styles.priceQuantityRow}>
                  <Text style={styles.itemPrice}>₹{item.price.toLocaleString()}</Text>
                  <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Payment Method Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="card-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.sectionLabel}>Payment method</Text>
          </View>

          {/* Payment Selection */}
          <View style={styles.paymentOptions}>
            {/* COD Option */}
            <TouchableOpacity
              style={[
                styles.paymentOption,
                selectedPaymentMethod === 'COD' && styles.selectedPaymentOption
              ]}
              onPress={() => setSelectedPaymentMethod('COD')}
            >
              <View style={styles.paymentRadio}>
                {selectedPaymentMethod === 'COD' && <View style={styles.paymentRadioSelected} />}
              </View>
              <View style={styles.paymentOptionContent}>
                <Text style={styles.paymentOptionText}>Cash on Delivery</Text>
                <Text style={styles.paymentOptionSubtext}>Pay when your order arrives</Text>
              </View>
            </TouchableOpacity>

            {/* Prepaid Option */}
            <TouchableOpacity
              style={[
                styles.paymentOption,
                selectedPaymentMethod === 'PREPAID' && styles.selectedPaymentOption
              ]}
              onPress={() => setSelectedPaymentMethod('PREPAID')}
            >
              <View style={styles.paymentRadio}>
                {selectedPaymentMethod === 'PREPAID' && <View style={styles.paymentRadioSelected} />}
              </View>
              <View style={styles.paymentOptionContent}>
                <Text style={styles.paymentOptionText}>Prepaid Payment</Text>
                <Text style={styles.paymentOptionSubtext}>UPI / Credit Card / Debit Card / Net Banking</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>

            {/* Additional Payment Options Button
            <TouchableOpacity 
              style={styles.morePaymentOptions}
              onPress={handleChangePaymentMethod}
            >
              <Text style={styles.morePaymentOptionsText}>More payment options</Text>
              <Ionicons name="chevron-forward" size={16} color={theme.colors.primary} />
            </TouchableOpacity> */}
          </View>
        </View>

        {/* Price Details Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="receipt-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.sectionLabel}>Order summary</Text>
          </View>

          <View style={styles.priceBreakdown}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Items ({orderDetails.items?.length || 0}):</Text>
              <Text style={styles.priceValue}>₹{orderDetails.subtotal?.toLocaleString()}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Delivery:</Text>
              <Text style={styles.priceValue}>
                {orderDetails.shipping === 0 ? 'FREE' : `₹${orderDetails.shipping}`}
              </Text>
            </View>
            {orderDetails.discount > 0 && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Discount:</Text>
                <Text style={[styles.priceValue, styles.discountText]}>
                  -₹{orderDetails.discount}
                </Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Order Total:</Text>
              <Text style={styles.totalValue}>₹{orderDetails.total?.toLocaleString()}</Text>
            </View>
          </View>
        </View>

        {/* Extra spacing to allow scrolling past the bottom fixed button */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={handleConfirmOrder}
          disabled={!orderDetails.address}
        >
          <Text style={styles.confirmBtnText}>
            {selectedPaymentMethod === 'COD'
              ? 'Place your order'
              : 'Proceed to payment'}
          </Text>
        </TouchableOpacity>
        <View style={styles.footerDetails}>
          <Text style={styles.totalBelowButton}>
            Order Total: <Text style={styles.totalValueFooter}>₹{orderDetails.total?.toLocaleString()}</Text>
          </Text>
          <Text style={styles.paymentMethodFooter}>
            {selectedPaymentMethod === 'COD' ? 'Pay on delivery' : 'Online payment'}
          </Text>
        </View>
      </View>
    </CView>
  );
}

