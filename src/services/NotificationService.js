import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import notifee, { AndroidImportance } from '@notifee/react-native';

class NotificationService {
  constructor() {
    this.fcmToken = null;
    this.isInitialized = false;
  }

  // Request permission for notifications
  async requestPermission() {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        return true;
      } else {
        console.log('[NotificationService] Notification permission denied');
        return false;
      }
    } catch (error) {
      console.error('[NotificationService] Error requesting notification permission:', error);
      return false;
    }
  }

  // Get FCM token
  async getFCMToken() {
    try {
      const token = await messaging().getToken();
      if (token) {
        this.fcmToken = token;
        return token;
      }
      return null;
    } catch (error) {
      console.error('[NotificationService] Error getting FCM token:', error);
      return null;
    }
  }

  // Save FCM token to user's document in Firestore
  async saveFCMTokenToFirestore(token) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        return false;
      }
      await firestore()
        .collection('users')
        .doc(currentUser.uid)
        .update({
          fcmToken: token,
          lastTokenUpdate: firestore.FieldValue.serverTimestamp()
        });
      return true;
    } catch (error) {
      console.error('[NotificationService] Error saving FCM token to Firestore:', error);
      return false;
    }
  }

  // Remove FCM token from user's document
  async removeFCMTokenFromFirestore() {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        return false;
      }
      await firestore()
        .collection('users')
        .doc(currentUser.uid)
        .update({
          fcmToken: firestore.FieldValue.delete(),
          lastTokenUpdate: firestore.FieldValue.serverTimestamp()
        });
      return true;
    } catch (error) {
      console.error('[NotificationService] Error removing FCM token from Firestore:', error);
      return false;
    }
  }

  // Initialize notification service
  async initialize() {
    if (this.isInitialized) {
      return;
    }
    try {
      // Request permission
      const hasPermission = await this.requestPermission();
      if (!hasPermission) {
        console.log('[NotificationService] Notification permission not granted');
        return;
      }
      // Get FCM token
      const token = await this.getFCMToken();
      if (token) {
        // Save token to Firestore (works for both user and admin roles)
        await this.saveFCMTokenToFirestore(token);
        // Save token locally
        await AsyncStorage.setItem('fcmToken', token);
      } else {
        console.warn('[NotificationService] No FCM token received');
      }
      // Create notification channels (Android)
      await notifee.createChannel({
        id: 'test_notifications',
        name: 'Test Notifications',
        importance: AndroidImportance.HIGH,
        sound: 'suyanotification', // Custom notification sound
      });
      await notifee.createChannel({
        id: 'general_notifications',
        name: 'General Notifications',
        importance: AndroidImportance.HIGH,
        sound: 'suyanotification', // Custom notification sound
      });
      await notifee.createChannel({
        id: 'new_orders',
        name: 'New Orders',
        importance: AndroidImportance.HIGH,
        sound: 'suyanotification', // Custom notification sound
      });
      // Listen for token refresh
      messaging().onTokenRefresh(token => {
        this.fcmToken = token;
        this.saveFCMTokenToFirestore(token);
        AsyncStorage.setItem('fcmToken', token);
      });
      // Set up message handlers
      this.setupMessageHandlers();
      this.isInitialized = true;
    } catch (error) {
      console.error('[NotificationService] Error initializing notification service:', error);
    }
  }

  // Set up message handlers
  setupMessageHandlers() {
    // Handle messages when app is in foreground
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      try {
        console.log('[FCM foreground message received]', remoteMessage);
        const notifType = remoteMessage.data?.type || 'unknown';
        console.log('[NotificationService] Notification type:', notifType);
        await notifee.displayNotification({
          title: remoteMessage.notification?.title || 'Suya Mobiles',
          body: remoteMessage.notification?.body || 'You have a new notification',
          android: {
            channelId: remoteMessage.data?.type === 'test' ? 'test_notifications' : 'general_notifications',
            smallIcon: 'ic_launcher',
            color: '#FF6B35',
          },
          data: remoteMessage.data,
        });
        console.log('[NotificationService] Notifee displayNotification called');
      } catch (err) {
        console.error('[NotificationService] Error handling foreground notification:', err);
      }
      this.handleNotification(remoteMessage);
    });

    // Handle notification open when app is in background/quit
    messaging().onNotificationOpenedApp(remoteMessage => {
      this.handleNotification(remoteMessage);
    });

    // Check if app was opened from a notification
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          this.handleNotification(remoteMessage);
        }
      });

    return unsubscribeForeground;
  }

  // Handle notification data for both user and admin
  handleNotification(remoteMessage) {
    const { data, notification } = remoteMessage;

    // Admin receives new order notification
    if (data?.type === 'new_order') {
      if (data.orderId) {
        // navigation logic here
        console.log('[NotificationService] New order notification received:', data);
      }
    }
    // User receives order update notification
    else if (data?.type === 'order_update') {
      if (data.orderId) {
        console.log('[NotificationService] Order update notification received:', data);

        // Log detailed update information
        if (data.updateType) {
          switch (data.updateType) {
            case 'price':
              console.log(`[NotificationService] Price update: ${data.oldPrice} → ${data.newPrice} (${data.priceChange > 0 ? '+' : ''}${data.priceChange})`);
              break;
            case 'status':
              console.log(`[NotificationService] Status update: ${data.oldStatus} → ${data.newStatus}`);
              break;
            case 'price_and_status':
              console.log(`[NotificationService] Price & Status update: Price ${data.newPrice}, Status ${data.newStatus}`);
              break;
            default:
              console.log(`[NotificationService] General update for ${data.orderCategory} order`);
          }
        }

        // navigation logic here
      }
    }
    // Chat/message notification
    else if (data?.type === 'message') {
      // handle chat/message
      console.log('[NotificationService] Message notification received:', data);
    }
    // General notification
    else {
      console.log('[NotificationService] General notification received:', data);
    }
  }

  // Clean up when user logs out
  async cleanup() {
    try {
      await this.removeFCMTokenFromFirestore();
      await AsyncStorage.removeItem('fcmToken');
      this.fcmToken = null;
      this.isInitialized = false;
    } catch (error) {
      console.error('[NotificationService] Error cleaning up notification service:', error);
    }
  }

  // Get stored FCM token
  async getStoredFCMToken() {
    try {
      const token = await AsyncStorage.getItem('fcmToken');
      return token;
    } catch (error) {
      console.error('Error getting stored FCM token:', error);
      return null;
    }
  }

  // Check if notification service is initialized
  isServiceInitialized() {
    return this.isInitialized;
  }
}

// Create singleton instance
const notificationService = new NotificationService();

export default notificationService; 