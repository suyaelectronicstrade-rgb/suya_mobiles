import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import auth from '@react-native-firebase/auth';

// Cloud Functions (your existing endpoints)
const CLOUD_FUNCTION_URL = 'https://asia-south1-mobifix-4a6b9.cloudfunctions.net/sendTestNotification';

const TestNotification = () => {
  const [loading, setLoading] = useState(false);

  const testCustomSound = async () => {
    setLoading(true);
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        Alert.alert('Error', 'Please login first');
        return;
      }

      // Send a test notification with both notification + data payload
      const response = await fetch(CLOUD_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.uid,
          title: '🔔 Custom Sound Test',
          body: 'This notification uses custom sound and high priority.',
          data: {
            type: 'test_sound',
            testId: 'sound-' + Date.now(),
          },
        }),
      });

      if (!response.ok) throw new Error('Network response was not ok');
      Alert.alert('Success', 'Custom sound notification sent! Lock your phone and check.');
    } catch (error) {
      console.error('Test notification error:', error);
      Alert.alert('Error', 'Failed to send test notification. Check logs for details.');
    } finally {
      setLoading(false);
    }
  };

  const testOrderUpdateNotification = async () => {
    setLoading(true);
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        Alert.alert('Error', 'Please login first');
        return;
      }

      const response = await fetch(CLOUD_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.uid,
          title: '📱 Order Price Updated!',
          body: 'Your order #TEST123 price updated from ₹1,000 → ₹1,200',
          data: {
            orderId: 'test-order-123',
            orderNumber: 'TEST123',
            modelName: 'Test Device',
            oldPrice: '1000',
            newPrice: '1200',
            type: 'order_update',
          },
        }),
      });

      if (!response.ok) throw new Error('Network response was not ok');
      Alert.alert('Success', 'Order update notification sent successfully!');
    } catch (error) {
      console.error('Order update notification error:', error);
      Alert.alert('Error', 'Failed to send order update notification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notification Test Panel</Text>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={testCustomSound}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Test Custom Sound</Text>}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={testOrderUpdateNotification}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Test Order Update</Text>}
      </TouchableOpacity>

      <Text style={styles.note}>
        📱 Tip: Lock your device and ensure “Battery optimization” is off for this app in Samsung settings.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fafafa',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 25,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#FF6B35',
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 10,
    marginBottom: 15,
    width: '80%',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  note: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
});

export default TestNotification;
