import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import axios from 'axios';

const SEND_NOTIFICATION_URL = 'https://asia-south1-mobifix-4a6b9.cloudfunctions.net/sendNotificationToUser';

/**
 * Fetches all notifications for the current user
 * @param {number} limit - Number of notifications to fetch
 * @param {string} userRole - Role of the user ('user' or 'admin')
 * @returns {Array} List of notifications
 */
export async function getNotifications(limit = 50, userRole = 'user') {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }
    // console.log('[getNotifications] Fetching notifications for UID:', currentUser.uid, 'Role:', userRole);

    // New query: use recipientId and recipientRole for precise matching
    const snapshot = await firestore()
      .collection('notifications')
      .where('recipientId', '==', currentUser.uid)
      .where('recipientRole', '==', userRole)
      .orderBy('sentAt', 'desc')
      .limit(limit)
      .get();

    // console.log('[getNotifications] Query returned', snapshot.size, 'documents');
    
    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      sentAt: doc.data().sentAt?.toDate?.() || doc.data().sentAtLocal?.toDate?.() || new Date(),
      isRead: doc.data().readBy?.includes(currentUser.uid) || false
    }));

    return notifications;
  } catch (error) {
    console.error('[getNotifications] Error fetching notifications:', error);
    // If index error occurs, try fetching without ordering
    if (error.code === 'failed-precondition') {
      try {
        const currentUser = auth().currentUser;
        const snapshot = await firestore()
          .collection('notifications')
          .where('recipientId', '==', currentUser.uid)
          .where('recipientRole', '==', userRole)
          .get();

        const notifications = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          sentAt: doc.data().sentAt?.toDate?.() || new Date(),
          isRead: doc.data().readBy?.includes(currentUser.uid) || false
        }))
        .sort((a, b) => b.sentAt - a.sentAt) // Sort in memory
        .slice(0, limit); // Apply limit in memory

        return notifications;
      } catch (fallbackError) {
        console.error('[getNotifications] Fallback error:', fallbackError);
        throw fallbackError;
      }
    }
    throw error;
  }
}

/**
 * Marks a notification as read
 * @param {string} notificationId - Notification ID
 * @returns {boolean} Success status
 */
export async function markNotificationAsRead(notificationId) {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    await firestore()
      .collection('notifications')
      .doc(notificationId)
      .update({
        readBy: firestore.FieldValue.arrayUnion(currentUser.uid),
        readAt: firestore.FieldValue.serverTimestamp()
      });

    return true;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
}

/**
 * Marks all notifications as read for the current user (supports both user and admin)
 * @returns {boolean} Success status
 */
export async function markAllNotificationsAsRead() {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    // Fetch user role from Firestore
    const userDoc = await firestore().collection('users').doc(currentUser.uid).get();
    const userRole = userDoc.exists && userDoc.data().role ? userDoc.data().role : 'user';

    // Query notifications for this user and role
    const notificationsSnapshot = await firestore()
      .collection('notifications')
      .where('recipientId', '==', currentUser.uid)
      .where('recipientRole', '==', userRole)
      .get();

    const batch = firestore().batch();
    let hasUpdates = false;
    notificationsSnapshot.docs.forEach(doc => {
      const data = doc.data();
      const readBy = Array.isArray(data.readBy) ? data.readBy : [];
      if (!readBy.includes(currentUser.uid)) {
        const ref = firestore().collection('notifications').doc(doc.id);
        batch.update(ref, {
          readBy: firestore.FieldValue.arrayUnion(currentUser.uid),
          readAt: firestore.FieldValue.serverTimestamp()
        });
        hasUpdates = true;
      }
    });

    if (hasUpdates) {
      await batch.commit();
    }
    return true;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
}

/**
 * Deletes a notification
 * @param {string} notificationId - Notification ID
 * @returns {boolean} Success status
 */
export async function deleteNotification(notificationId) {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    await firestore()
      .collection('notifications')
      .doc(notificationId)
      .delete();

    return true;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
}

/**
 * Gets unread notification count for the current user
 * @returns {number} Count of unread notifications
 */
export async function getUnreadNotificationCount() {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) return 0;

    // Get user role from cache or Firestore
    const userDoc = await firestore().collection('users').doc(currentUser.uid).get();
    const userRole = userDoc.exists ? userDoc.data().role : 'user';

    // Use more precise query with recipientId and recipientRole
    const snapshot = await firestore()
      .collection('notifications')
      .where('recipientId', '==', currentUser.uid)
      .where('recipientRole', '==', userRole)
      .where('readBy', 'not-in', [[currentUser.uid]])
      .count()  // Use count() instead of get()
      .get();

    return snapshot.data().count;
  } catch (error) {
    console.error('Error getting unread notification count:', error);
    return 0;
  }
}

/**
 * Sets up real-time updates for notifications
 * @param {Function} onUpdate - Callback for updates
 * @param {Function} onError - Callback for errors
 * @param {string} userRole - Role of the user ('user' or 'admin')
 * @returns {Function} Unsubscribe function
 */
export function subscribeToNotifications(onUpdate, onError, userRole = 'user') {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      onError(new Error('User not authenticated'));
      return () => {};
    }
    // console.log('[subscribeToNotifications] Subscribing for UID:', currentUser.uid, 'Role:', userRole);

    // New query: use recipientId and recipientRole for precise matching
    return firestore()
      .collection('notifications')
      .where('recipientId', '==', currentUser.uid)
      .where('recipientRole', '==', userRole)
      .onSnapshot(
        (snapshot) => {
          const notifications = snapshot.docs
            .map(doc => ({
              id: doc.id,
              ...doc.data(),
              sentAt: doc.data().sentAt?.toDate?.() || doc.data().sentAtLocal?.toDate?.() || new Date(),
              isRead: doc.data().readBy?.includes(currentUser.uid) || false
            }))
            .sort((a, b) => b.sentAt - a.sentAt); // Sort in memory
          
          onUpdate(notifications);
        },
        (error) => {
          console.error('[subscribeToNotifications] Error:', error);
          onError(error);
        }
      );
  } catch (error) {
    console.error('[subscribeToNotifications] Error:', error);
    onError(error);
    return () => {};
  }
}

/**
 * Sets up real-time updates for unread notification count
 * @param {Function} onUpdate - Callback for updates
 * @param {Function} onError - Callback for errors
 * @returns {Function} Unsubscribe function
 */
export function subscribeToUnreadNotificationCount(onUpdate, onError) {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      onError(new Error('User not authenticated'));
      return () => { };
    }

    // First get user role to use the correct subscription
    return firestore()
      .collection('users')
      .doc(currentUser.uid)
      .get()
      .then(userDoc => {
        const userRole = userDoc.exists ? userDoc.data().role : 'user';

        // Use subscribeToNotifications which already handles role-based filtering and isRead logic
        return subscribeToNotifications(
          (notifications) => {
            const unreadCount = notifications.filter(n => !n.isRead).length;
            onUpdate(unreadCount);
          },
          onError,
          userRole
        );
      })
      .catch(error => {
        console.error('Error in subscribeToUnreadNotificationCount:', error);
        onError(error);
        return () => { };
      });
  } catch (error) {
    console.error('Subscribe to unread count error:', error);
    onError(error);
    return () => { };
  }
}


/**
 * Creates a test notification (for admin use)
 * @param {object} notificationData - Notification data
 * @returns {string} Notification ID
 */
export async function createTestNotification(notificationData) {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    // Check if user is admin
    const userDoc = await firestore()
      .collection('users')
      .doc(currentUser.uid)
      .get();

    if (!userDoc.exists || userDoc.data().role !== 'admin') {
      throw new Error('Admin access required');
    }

    const notification = {
      title: notificationData.title || 'Test Notification',
      body: notificationData.body || 'This is a test notification',
      data: notificationData.data || {},
      recipients: [currentUser.uid], // legacy
      recipientId: currentUser.uid,
      recipientRole: userDoc.data().role,
      sentAt: firestore.FieldValue.serverTimestamp(),
      type: 'test',
      status: 'sent'
    };

    const docRef = await firestore()
      .collection('notifications')
      .add(notification);

    return docRef.id;
  } catch (error) {
    console.error('Error creating test notification:', error);
    throw error;
  }
}

export async function getAllAdminUserIds() {
  const snapshot = await firestore()
    .collection('users')
    .where('role', '==', 'admin')
    .get();
  return snapshot.docs.map(doc => doc.id);
}

export async function getAllAdminUserIdsWithFcm() {
  const snapshot = await firestore()
    .collection('users')
    .where('role', '==', 'admin')
    .get();
  // Only return users with a non-empty fcmToken
  return snapshot.docs
    .filter(doc => !!doc.data().fcmToken)
    .map(doc => doc.id);
}

export async function getAllUserIdsWithFcm() {
  const snapshot = await firestore()
    .collection('users')
    .where('role', '==', 'user')
    .get();
  // Only return users with a non-empty fcmToken
  return snapshot.docs
    .filter(doc => !!doc.data().fcmToken)
    .map(doc => doc.id);
}

/**
 * Removes the FCM token from a user document in Firestore
 * @param {string} userId - User ID
 */
export async function removeFcmTokenForUser(userId) {
  if (!userId) return;
  try {
    await firestore().collection('users').doc(userId).update({
      fcmToken: firestore.FieldValue.delete(),
    });
    console.log(`Removed invalid FCM token for user ${userId}`);
  } catch (error) {
    console.error(`Failed to remove FCM token for user ${userId}:`, error.message);
  }
}

function stringifyData(data) {
  if (!data) return {};
  const result = {};
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      result[key] = String(data[key]);
    }
  }
  return result;
}

// Helper function to check for duplicate notifications
async function checkForDuplicateNotification(userId, title, body, data, timeWindow = 30000) {
  try {
    const now = new Date();
    const timeThreshold = new Date(now.getTime() - timeWindow); // 30 seconds window
    
    const snapshot = await firestore()
      .collection('notifications')
      .where('recipientId', '==', userId)
      .where('title', '==', title)
      .where('body', '==', body)
      .where('sentAt', '>', timeThreshold)
      .limit(1)
      .get();
    
    return !snapshot.empty;
  } catch (error) {
    console.warn('Error checking for duplicate notification:', error);
    return false; // Allow notification if check fails
  }
}

export async function sendNotificationToMultipleUsers({ userIds, title, body, data, role }) {
  // role is required for new notification structure
  const SEND_NOTIFICATION_URL = 'https://asia-south1-mobifix-4a6b9.cloudfunctions.net/sendNotificationToUser';
  return Promise.all(
    userIds
      .filter(userId => !!userId)
      .map(async userId => {
        // console.log('Sending notification to:', userId, { title, body, data, role });
        try {
          // Check for duplicate notification
          const isDuplicate = await checkForDuplicateNotification(userId, title, body, data);
          if (isDuplicate) {
            console.log(`Skipping duplicate notification for user ${userId}:`, title);
            return { userId, status: 'duplicate_skipped' };
          }
          
          // Send push notification via FCM (Cloud Function will handle Firestore storage)
          await axios.post(SEND_NOTIFICATION_URL, {
            userId,
            title,
            body,
            data: stringifyData(data),
          });
        } catch (error) {
          const errMsg = error?.response?.data?.error || error?.message;
          if (errMsg && (errMsg.includes('no FCM token') || errMsg.includes('Requested entity was not found'))) {
            console.warn(`Notification not sent to user ${userId}: ${errMsg}`);
            await removeFcmTokenForUser(userId);
            return { userId, status: 'no_fcm_token' };
          }
          console.error('Notification error for user', userId, error?.response?.data || error.message);
          // Only throw for other errors
          throw error;
        }
      })
  );
}

export async function sendNotificationToUser({ userId, title, body, data, role }) {
  try {
    const SEND_NOTIFICATION_URL = 'https://asia-south1-mobifix-4a6b9.cloudfunctions.net/sendNotificationToUser';
    
    // Check for duplicate notification
    const isDuplicate = await checkForDuplicateNotification(userId, title, body, data);
    if (isDuplicate) {
      console.log(`Skipping duplicate notification for user ${userId}:`, title);
      return { userId, status: 'duplicate_skipped' };
    }
    
    // Send push notification via FCM (Cloud Function will handle Firestore storage)
    const response = await axios.post(SEND_NOTIFICATION_URL, {
      userId,
      title,
      body,
      data: stringifyData(data),
    });
    return response.data;
  } catch (error) {
    const errMsg = error?.response?.data?.error || error?.message;
    if (errMsg && errMsg.includes('no FCM token')) {
      console.warn(`Notification not sent to user ${userId}: no FCM token.`);
      return { userId, status: 'no_fcm_token' };
    }
    console.error('Error sending notification:', error?.response?.data || error.message);
    throw error;
  }
}

/**
 * Sends a detailed order update notification with specific information about what was changed
 * @param {object} params - Notification parameters
 * @param {string} params.userId - User ID to send notification to
 * @param {string} params.orderId - Order ID
 * @param {string} params.orderNumber - Order number (e.g., ORD123456)
 * @param {string} params.modelName - Model name
 * @param {string} params.updateType - Type of update ('price', 'status', 'general')
 * @param {object} params.updateDetails - Details about the update
 * @param {string} params.orderCategory - Order category ('mobile' or 'laptop')
 * @param {string} params.role - User role ('user' or 'admin')
 * @returns {Promise} Notification result
 */
export async function sendOrderUpdateNotification({
  userId,
  orderId,
  orderNumber,
  modelName,
  updateType,
  updateDetails,
  orderCategory = 'mobile',
  role = 'user'
}) {
  try {
    let title, body, data;

    switch (updateType) {
      case 'price':
        const oldPrice = updateDetails.oldPrice || 0;
        const newPrice = updateDetails.newPrice || 0;
        const priceChange = newPrice - oldPrice;
        const priceChangeText = priceChange > 0 ? 'increased' : priceChange < 0 ? 'decreased' : 'updated';
        
        title = 'Order Price Updated';
        body = `Your ${orderCategory} order #${orderNumber} final price is ₹${newPrice.toLocaleString('en-IN')}`;
        data = {
          orderId,
          orderNumber,
          modelName,
          orderCategory,
          updateType: 'price',
          oldPrice: String(oldPrice),
          newPrice: String(newPrice),
          priceChange: String(priceChange),
          type: 'order_update'
        };
        break;

      case 'status':
        const oldStatus = updateDetails.oldStatus || '';
        const newStatus = updateDetails.newStatus || '';
        
        title = 'Order Status Updated';
        body = `Your ${orderCategory} order #${orderNumber} status has been updated to ${newStatus}`;
        data = {
          orderId,
          orderNumber,
          modelName,
          orderCategory,
          updateType: 'status',
          oldStatus,
          newStatus,
          type: 'order_update'
        };
        break;

      case 'price_and_status':
        const price = updateDetails.newPrice || 0;
        const status = updateDetails.newStatus || '';
        
        title = 'Order Updated';
        body = `Your ${orderCategory} order #${orderNumber} has been updated - Price: ₹${price.toLocaleString('en-IN')}, Status: ${status}`;
        data = {
          orderId,
          orderNumber,
          modelName,
          orderCategory,
          updateType: 'price_and_status',
          newPrice: String(price),
          newStatus: status,
          type: 'order_update'
        };
        break;

      default:
        title = 'Order Updated';
        body = `Your ${orderCategory} order #${orderNumber} has been updated by admin`;
        data = {
          orderId,
          orderNumber,
          modelName,
          orderCategory,
          updateType: 'general',
          type: 'order_update'
        };
    }

    return await sendNotificationToUser({
      userId,
      title,
      body,
      data,
      role
    });
  } catch (error) {
    console.error('Error sending order update notification:', error);
    throw error;
  }
}

/**
 * Sends a detailed admin notification about order updates
 * @param {object} params - Notification parameters
 * @param {Array} params.adminIds - Array of admin user IDs
 * @param {string} params.orderId - Order ID
 * @param {string} params.orderNumber - Order number
 * @param {string} params.modelName - Model name
 * @param {string} params.updateType - Type of update ('price', 'status', 'general')
 * @param {object} params.updateDetails - Details about the update
 * @param {string} params.orderCategory - Order category ('mobile' or 'laptop')
 * @returns {Promise} Notification result
 */
export async function sendAdminOrderUpdateNotification({
  adminIds,
  orderId,
  orderNumber,
  modelName,
  updateType,
  updateDetails,
  orderCategory = 'mobile'
}) {
  try {
    let title, body, data;

    switch (updateType) {
      case 'price':
        const oldPrice = updateDetails.oldPrice || 0;
        const newPrice = updateDetails.newPrice || 0;
        const priceChange = newPrice - oldPrice;
        const priceChangeText = priceChange > 0 ? 'increased' : priceChange < 0 ? 'decreased' : 'updated';
        
        title = `${orderCategory.charAt(0).toUpperCase() + orderCategory.slice(1)} Order Price Updated`;
        body = `Order #${orderNumber} final price is ₹${newPrice.toLocaleString('en-IN')}`;
        data = {
          orderId,
          orderNumber,
          modelName,
          orderCategory,
          updateType: 'price',
          oldPrice: String(oldPrice),
          newPrice: String(newPrice),
          priceChange: String(priceChange),
          type: 'order_update'
        };
        break;

      case 'status':
        const oldStatus = updateDetails.oldStatus || '';
        const newStatus = updateDetails.newStatus || '';
        
        title = `${orderCategory.charAt(0).toUpperCase() + orderCategory.slice(1)} Order Status Updated`;
        body = `Order #${orderNumber} status changed from ${oldStatus} to ${newStatus}`;
        data = {
          orderId,
          orderNumber,
          modelName,
          orderCategory,
          updateType: 'status',
          oldStatus,
          newStatus,
          type: 'order_update'
        };
        break;

      case 'price_and_status':
        const price = updateDetails.newPrice || 0;
        const status = updateDetails.newStatus || '';
        
        title = `${orderCategory.charAt(0).toUpperCase() + orderCategory.slice(1)} Order Updated`;
        body = `Order #${orderNumber} updated - Price: ₹${price.toLocaleString('en-IN')}, Status: ${status}`;
        data = {
          orderId,
          orderNumber,
          modelName,
          orderCategory,
          updateType: 'price_and_status',
          newPrice: String(price),
          newStatus: status,
          type: 'order_update'
        };
        break;

      default:
        title = `${orderCategory.charAt(0).toUpperCase() + orderCategory.slice(1)} Order Updated`;
        body = `Order #${orderNumber} has been updated`;
        data = {
          orderId,
          orderNumber,
          modelName,
          orderCategory,
          updateType: 'general',
          type: 'order_update'
        };
    }

    return await sendNotificationToMultipleUsers({
      userIds: adminIds,
      title,
      body,
      data,
      role: 'admin'
    });
  } catch (error) {
    console.error('Error sending admin order update notification:', error);
    throw error;
  }
}

/**
 * Removes duplicate notifications from the database
 * @param {string} userRole - Role of the user ('user' or 'admin')
 * @returns {Promise<number>} Number of duplicates removed
 */
export async function cleanupDuplicateNotifications(userRole = 'user') {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    console.log(`[cleanupDuplicateNotifications] Starting cleanup for ${userRole} role`);

    // Get all notifications for the current user
    const snapshot = await firestore()
      .collection('notifications')
      .where('recipientId', '==', currentUser.uid)
      .where('recipientRole', '==', userRole)
      .orderBy('sentAt', 'desc')
      .get();

    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Group notifications by content (title + body + data)
    const groups = {};
    notifications.forEach(notification => {
      const key = `${notification.title}|${notification.body}|${JSON.stringify(notification.data || {})}`;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(notification);
    });

    // Remove duplicates (keep the most recent one)
    const batch = firestore().batch();
    let duplicatesRemoved = 0;

    Object.values(groups).forEach(group => {
      if (group.length > 1) {
        // Sort by sentAt (most recent first)
        group.sort((a, b) => {
          const dateA = a.sentAt?.toDate?.() || new Date(0);
          const dateB = b.sentAt?.toDate?.() || new Date(0);
          return dateB - dateA;
        });

        // Keep the first (most recent) one, delete the rest
        for (let i = 1; i < group.length; i++) {
          const docRef = firestore().collection('notifications').doc(group[i].id);
          batch.delete(docRef);
          duplicatesRemoved++;
        }
      }
    });

    if (duplicatesRemoved > 0) {
      await batch.commit();
      console.log(`[cleanupDuplicateNotifications] Removed ${duplicatesRemoved} duplicate notifications`);
    } else {
      console.log(`[cleanupDuplicateNotifications] No duplicates found`);
    }

    return duplicatesRemoved;
  } catch (error) {
    console.error('[cleanupDuplicateNotifications] Error:', error);
    throw error;
  }
}