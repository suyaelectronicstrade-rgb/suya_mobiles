// functions/index.js
const functions = require('firebase-functions');
const admin = require('firebase-admin');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const cors = require('cors')({ origin: true });

// Initialize Firebase Admin SDK
admin.initializeApp();

// Setup Razorpay instance with environment variables
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_FaQoMO0PXMAp7B',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'BwsQe1dimwFCwDWrN1vgzKjV',
});

// Helper to remove invalid FCM token from Firestore
async function removeInvalidFcmToken(userId) {
  if (!userId) return;
  await admin.firestore().collection('users').doc(userId).update({
    fcmToken: admin.firestore.FieldValue.delete(),
    lastTokenUpdate: admin.firestore.FieldValue.serverTimestamp()
  });
  console.warn('Removed invalid FCM token for user:', userId);
}

// Cloud Function to send notification when new order is created
// exports.sendNewOrderNotification = functions.firestore
//   .document('orders/{orderId}')
//   .onCreate(async (snap, context) => {
//     try {
//       const orderData = snap.data();
//       const orderId = context.params.orderId;

//       // Get all admin users
//       const adminUsersSnapshot = await admin.firestore()
//         .collection('users')
//         .where('role', '==', 'admin')
//         .get();

//       if (adminUsersSnapshot.empty) {
//         console.log('No admin users found');
//         return null;
//       }

//       // Get FCM tokens for all admin users
//       const adminTokens = [];
//       const adminUserIds = [];

//       for (const doc of adminUsersSnapshot.docs) {
//         const userData = doc.data();
//         if (userData.fcmToken) {
//           adminTokens.push(userData.fcmToken);
//           adminUserIds.push(doc.id);
//         }
//       }

//       if (adminTokens.length === 0) {
//         console.log('No admin users with FCM tokens found');
//         return null;
//       }

//       // Prepare notification message
//       const notification = {
//         title: 'New Order Received! 📱',
//         body: `Order #${orderData.orderId} - ${orderData.modelName || 'Mobile Device'} - ₹${orderData.pricing?.finalPrice || orderData.estimatedPrice || 'N/A'}`,
//         data: {
//           orderId: orderId,
//           orderNumber: orderData.orderId,
//           modelName: orderData.modelName || 'Mobile Device',
//           price: String(orderData.pricing?.finalPrice || orderData.estimatedPrice || 0),
//           type: 'new_order',
//           click_action: 'FLUTTER_NOTIFICATION_CLICK'
//         }
//       };

//       // Send notification to all admin users
//       const message = {
//         notification: notification,
//         data: notification.data,
//         tokens: adminTokens,
//         android: {
//           notification: {
//             channelId: 'new_orders',
//             priority: 'high',
//             defaultSound: true,
//             defaultVibrateTimings: true,
//             icon: 'ic_launcher',
//             color: '#FF6B35'
//           }
//         },
//         apns: {
//           payload: {
//             aps: {
//               sound: 'default',
//               badge: 1
//             }
//           }
//         }
//       };

//       const response = await admin.messaging().sendMulticast(message);
      
//       // console.log('Notification sent successfully:', {
//       //   successCount: response.successCount,
//       //   failureCount: response.failureCount,
//       //   orderId: orderId,
//       //   adminCount: adminTokens.length
//       // });

//       // Log failed tokens for debugging
//       if (response.failureCount > 0) {
//         const failedTokens = [];
//         response.responses.forEach((resp, idx) => {
//           if (!resp.success) {
//             failedTokens.push({
//               token: adminTokens[idx],
//               userId: adminUserIds[idx],
//               error: resp.error
//             });
//         }
//       });
//       console.log('Failed to send notifications to:', failedTokens);
//     }

//       // Store notification in Firestore for admin panel
//       await admin.firestore().collection('notifications').add({
//         title: notification.title,
//         body: notification.body,
//         data: notification.data,
//         recipients: adminUserIds,
//         sentAt: admin.firestore.FieldValue.serverTimestamp(),
//         type: 'new_order',
//         orderId: orderId,
//         status: 'sent'
//       });

//       return { success: true, sentTo: adminTokens.length };
//     } catch (error) {
//       console.error('Error sending new order notification:', error);
//       return { error: error.message };
//     }
//   });

// Enable Cloud Function to send notification when new laptop order is created
// exports.sendNewLaptopOrderNotification = functions.firestore
//   .document('laptopOrders/{orderId}')
//   .onCreate(async (snap, context) => {
//     try {
//       const orderData = snap.data();
//       const orderId = context.params.orderId;

//       // Get all admin users
//       const adminUsersSnapshot = await admin.firestore()
//         .collection('users')
//         .where('role', '==', 'admin')
//         .get();

//       if (adminUsersSnapshot.empty) {
//         console.log('No admin users found');
//         return null;
//       }

//       // Get FCM tokens for all admin users
//       const adminTokens = [];
//       const adminUserIds = [];

//       for (const doc of adminUsersSnapshot.docs) {
//         const userData = doc.data();
//         if (userData.fcmToken) {
//           adminTokens.push(userData.fcmToken);
//           adminUserIds.push(doc.id);
//         }
//       }

//       if (adminTokens.length === 0) {
//         console.log('No admin users with FCM tokens found');
//         return null;
//       }

//       // Prepare notification message
//       const notification = {
//         title: 'New Laptop Order Received! ',
//         body: `Laptop Order #${orderData.orderId} - ${orderData.model || 'Laptop'} - ₹${orderData.pricing?.finalPrice || orderData.pricing?.basePrice || 'N/A'}`,
//         data: {
//           orderId: orderId,
//           orderNumber: orderData.orderId,
//           modelName: orderData.model || 'Laptop',
//           price: String(orderData.pricing?.finalPrice || orderData.pricing?.basePrice || 0),
//           type: 'new_order', // use unified type for admin UI
//           orderCategory: 'laptop',
//           click_action: 'FLUTTER_NOTIFICATION_CLICK'
//         }
//       };

//       // Send notification to all admin users
//       const message = {
//         notification: notification,
//         data: notification.data,
//         tokens: adminTokens,
//         android: {
//           notification: {
//             channelId: 'new_orders',
//             priority: 'high',
//             defaultSound: true,
//             defaultVibrateTimings: true,
//             icon: 'ic_launcher',
//             color: '#FF6B35'
//           }
//         },
//         apns: {
//           payload: {
//             aps: {
//               sound: 'default',
//               badge: 1
//             }
//           }
//         }
//       };

//       const response = await admin.messaging().sendMulticast(message);
      
//       // Log failed tokens for debugging
//       if (response.failureCount > 0) {
//         const failedTokens = [];
//         response.responses.forEach((resp, idx) => {
//           if (!resp.success) {
//             failedTokens.push({
//               token: adminTokens[idx],
//               userId: adminUserIds[idx],
//               error: resp.error
//             });
//           }
//         });
//         console.log('Failed to send laptop order notifications to:', failedTokens);
//       }

//       // Store notification in Firestore for admin panel
//       await admin.firestore().collection('notifications').add({
//         title: notification.title,
//         body: notification.body,
//         data: notification.data,
//         recipients: adminUserIds,
//         sentAt: admin.firestore.FieldValue.serverTimestamp(),
//         type: 'new_order', // use unified type for admin UI
//         orderId: orderId,
//         status: 'sent'
//       });

//       return { success: true, sentTo: adminTokens.length };
//     } catch (error) {
//       console.error('Error sending new laptop order notification:', error);
//       return { error: error.message };
//     }
//   });

// Cloud Function to create a Razorpay order
exports.createRazorpayOrder = functions.region('asia-south1').https.onRequest({
  memory: '256MB',
  timeoutSeconds: 60,
  cpu: 1,
}, (req, res) => {
  return cors(req, res, async () => {
    try {
      const data = req.body;
      
      // Validate required fields
      if (!data.amount || isNaN(parseInt(data.amount))) {
        return res.status(400).json({ error: 'Valid amount is required' });
      }
      
      // Optional: Add userId to track who created the order
      const userId = data.userId || 'anonymous';
      
      const options = {
        amount: parseInt(data.amount), // amount in paise (multiply by 100 if sending in rupees)
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
        notes: {
          userId: userId,
          productInfo: data.productInfo || 'No product info provided'
        }
      };

      const order = await razorpay.orders.create(options);
      // console.log('Order created:', order.id);
      
      // Optional: Store order in Firestore
      await admin.firestore().collection('orders').doc(order.id).set({
        ...order,
        status: 'created',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        userId: userId
      });
      
      return res.status(200).json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_FaQoMO0PXMAp7B'
      });
    } catch (error) {
      console.error('Razorpay order creation failed:', error);
      return res.status(500).json({ error: 'Payment processing error' });
    }
  });
});

// Cloud Function to verify Razorpay payment
exports.verifyRazorpayPayment = functions.region('asia-south1').https.onRequest({
  memory: '256MB',
  timeoutSeconds: 60,
  cpu: 1,
}, (req, res) => {
  return cors(req, res, async () => {
    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      } = req.body;
      
      // Validate required fields
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ 
          error: 'Missing required payment verification parameters' 
        });
      }
      
      // Create a signature to verify payment
      const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
      const secret = process.env.RAZORPAY_KEY_SECRET || 'BwsQe1dimwFCwDWrN1vgzKjV';
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(payload)
        .digest('hex');
        
      // Verify signature
      const isValid = expectedSignature === razorpay_signature;
      
      if (!isValid) {
        console.error('Payment signature verification failed');
        return res.status(400).json({ error: 'Invalid payment signature' });
      }
      
      // Get payment details from Razorpay
      const payment = await razorpay.payments.fetch(razorpay_payment_id);
      
      // Update order status in Firestore
      await admin.firestore().collection('orders').doc(razorpay_order_id).update({
        status: 'paid',
        paymentId: razorpay_payment_id,
        paymentInfo: payment,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Optional: Update user's purchase history
      if (payment.notes && payment.notes.userId) {
        await admin.firestore().collection('users')
          .doc(payment.notes.userId)
          .collection('purchases')
          .doc(razorpay_payment_id)
          .set({
            orderId: razorpay_order_id,
            amount: payment.amount,
            currency: payment.currency,
            status: payment.status,
            method: payment.method,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
      }
      
      return res.status(200).json({
        success: true,
        message: 'Payment verified successfully',
        paymentId: razorpay_payment_id
      });
    } catch (error) {
      console.error('Payment verification failed:', error);
      return res.status(500).json({ error: 'Payment verification error' });
    }
  });
});

// Process refund function
exports.processRefund = functions.region('asia-south1').https.onRequest({
  memory: '256MB',
  timeoutSeconds: 60,
  cpu: 1,
}, (req, res) => {
  return cors(req, res, async () => {
    try {
      const { paymentId, amount, notes } = req.body;
      
      // Validate required fields
      if (!paymentId) {
        return res.status(400).json({ error: 'Payment ID is required' });
      }
      
      // Optional partial refund amount (in paise)
      const refundAmount = amount || null;
      
      // Process refund through Razorpay
      const refund = await razorpay.payments.refund(paymentId, {
        amount: refundAmount,
        notes: notes || {
          reason: 'Customer requested refund'
        }
      });
      
      // Store refund info in Firestore
      await admin.firestore().collection('refunds').doc(refund.id).set({
        ...refund,
        status: 'initiated',
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Update original order
      const payment = await razorpay.payments.fetch(paymentId);
      if (payment.order_id) {
        await admin.firestore().collection('orders').doc(payment.order_id).update({
          refundStatus: refundAmount ? 'partially_refunded' : 'refunded',
          refundId: refund.id,
          refundAmount: refundAmount || payment.amount,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      }
      
      return res.status(200).json({
        success: true,
        refundId: refund.id,
        status: refund.status
      });
    } catch (error) {
      console.error('Refund processing failed:', error);
      return res.status(500).json({ error: 'Refund processing error' });
    }
  });
});

// Generate invoice function
exports.generateInvoice = functions.region('asia-south1').https.onRequest({
  memory: '256MB',
  timeoutSeconds: 60,
  cpu: 1,
}, (req, res) => {
  return cors(req, res, async () => {
    try {
      const { orderId, paymentId } = req.body;
      
      if (!orderId || !paymentId) {
        return res.status(400).json({ error: 'Order ID and Payment ID are required' });
      }
      
      // Get order details from Firestore
      const orderDoc = await admin.firestore().collection('orders').doc(orderId).get();
      if (!orderDoc.exists) {
        return res.status(404).json({ error: 'Order not found' });
      }
      
      const orderData = orderDoc.data();
      
      // Generate invoice using Razorpay API
      const invoiceOptions = {
        type: 'invoice',
        description: orderData.notes?.productInfo || 'Product purchase',
        customer: {
          name: orderData.notes?.customerName || 'Customer',
          email: orderData.notes?.customerEmail || '',
          contact: orderData.notes?.customerPhone || ''
        },
        line_items: [
          {
            name: orderData.notes?.productInfo || 'Product',
            amount: orderData.amount,
            currency: 'INR',
            quantity: 1
          }
        ],
        sms_notify: true,
        email_notify: true,
        notes: {
          orderId: orderId,
          paymentId: paymentId
        }
      };
      
      // Create invoice in Razorpay
      const invoice = await razorpay.invoices.create(invoiceOptions);
      
      // Store invoice in Firestore
      await admin.firestore().collection('invoices').doc(invoice.id).set({
        ...invoice,
        orderId: orderId,
        paymentId: paymentId,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Update order with invoice info
      await admin.firestore().collection('orders').doc(orderId).update({
        invoiceId: invoice.id,
        invoiceStatus: invoice.status,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      return res.status(200).json({
        success: true,
        invoiceId: invoice.id,
        invoiceUrl: invoice.short_url
      });
    } catch (error) {
      console.error('Invoice generation failed:', error);
      return res.status(500).json({ error: 'Invoice generation error' });
    }
  });
});

// Test notification function
exports.sendTestNotification = functions
  .region('asia-south1')
  .runWith({ memory: '256MB', timeoutSeconds: 60, cpu: 1 })
  .https
  .onRequest((req, res) => {
    return cors(req, res, async () => {
      try {
        const { userId } = req.body;
        
        if (!userId) {
          return res.status(400).json({ error: 'User ID is required' });
        }
        
        // Get user's FCM token
        const userDoc = await admin.firestore().collection('users').doc(userId).get();
        if (!userDoc.exists) {
          return res.status(404).json({ error: 'User not found' });
        }
        
        const userData = userDoc.data();
        if (!userData.fcmToken) {
          return res.status(400).json({ error: 'User has no FCM token' });
        }
        
        // Prepare test notification
        const notification = {
          title: 'Test Notification by gowtham',
          body: 'Welcome to Suya Mobiles'
        };
        
        const data = {
          type: 'test',
          timestamp: Date.now().toString(),
          click_action: 'FLUTTER_NOTIFICATION_CLICK'
        };
        
        // Send notification
        const message = {
          notification: notification,
          data: data,
          token: userData.fcmToken,
          android: {
            notification: {
              channelId: 'test_notifications',
              priority: 'high',
              defaultSound: false,
              sound: 'suyanotification',
              defaultVibrateTimings: true,
              icon: 'ic_launcher',
              color: '#FF6B35'
            }
          },
          apns: {
            payload: {
              aps: {
                sound: 'suyanotification.wav',
                badge: 1
              }
            }
          }
        };
        
        const response = await admin.messaging().send(message);
        
        // Remove undefined values from data before saving to Firestore
        const cleanData = Object.fromEntries(
          Object.entries(data).filter(([_, v]) => v !== undefined)
        );

        // Store notification in Firestore
        await admin.firestore().collection('notifications').add({
          title: notification.title,
          body: notification.body,
          data: cleanData,
          recipients: [userId],
          sentAt: admin.firestore.FieldValue.serverTimestamp(),
          type: 'test',
          status: 'sent'
        });
        
        return res.status(200).json({
          success: true,
          messageId: response,
          message: 'Test notification sent successfully'
        });
      } catch (error) {
        if (error.code === 'messaging/registration-token-not-registered' && req.body.userId) {
          await removeInvalidFcmToken(req.body.userId);
        }
        console.error('Test notification failed:', error, error?.stack, JSON.stringify(error));
        return res.status(500).json({ error: error.message || 'Test notification error' });
      }
    });
  });

exports.sendNotificationToUser = functions
  .region('asia-south1')
  .runWith({ memory: '256MB', timeoutSeconds: 60, cpu: 1 })
  .https
  .onRequest((req, res) => {
    return cors(req, res, async () => {
      try {
        const { userId, title, body, data } = req.body;
        if (!userId || !title || !body) {
          return res.status(400).json({ error: 'userId, title, and body are required' });
        }

        // Get user's FCM token
        const userDoc = await admin.firestore().collection('users').doc(userId).get();
        if (!userDoc.exists) {
          return res.status(404).json({ error: 'User not found' });
        }
        const userData = userDoc.data();
        if (!userData.fcmToken) {
          return res.status(400).json({ error: 'User has no FCM token' });
        }

        // Prepare notification
        const notification = { title, body };
        const cleanData = data
          ? Object.fromEntries(Object.entries(data).filter(([_, v]) => v !== undefined))
          : {};

        // Send notification
        const message = {
          notification,
          data: cleanData,
          token: userData.fcmToken,
          android: {
            notification: {
              channelId: 'general_notifications',
              priority: 'high',
              defaultSound: false,
              sound: 'suyanotification',
              defaultVibrateTimings: true,
              icon: 'ic_launcher',
              color: '#FF6B35',
            }
          },
          apns: {
            payload: {
              aps: {
                sound: 'suyanotification.wav',
                badge: 1
              }
            }
          }
        };

        const response = await admin.messaging().send(message);

        // Store notification in Firestore
        await admin.firestore().collection('notifications').add({
          title,
          body,
          data: cleanData,
          recipients: [userId], // legacy
          recipientId: userId,
          recipientRole: userData.role || 'user', // Get role from user document
          sentAt: admin.firestore.FieldValue.serverTimestamp(),
          sentAtLocal: new Date(), // fallback for immediate ordering
          type: cleanData.type || 'general',
          status: 'sent'
        });

        return res.status(200).json({
          success: true,
          messageId: response,
          message: 'Notification sent successfully'
        });
      } catch (error) {
        if (error.code === 'messaging/registration-token-not-registered' && req.body.userId) {
          await removeInvalidFcmToken(req.body.userId);
        }
        console.error('Notification send failed:', error, error?.stack, JSON.stringify(error));
        return res.status(500).json({ error: error.message || 'Notification send error' });
      }
    });
  });

exports.sendNotificationToRole = functions
  .region('asia-south1')
  .runWith({ memory: '256MB', timeoutSeconds: 60, cpu: 1 })
  .https
  .onRequest((req, res) => {
    return cors(req, res, async () => {
      try {
        const { role, title, body, data } = req.body;
        if (!role || !title || !body) {
          return res.status(400).json({ error: 'role, title, and body are required' });
        }

        // Query all users with the given role
        const usersSnapshot = await admin.firestore()
          .collection('users')
          .where('role', '==', role)
          .get();

        if (usersSnapshot.empty) {
          return res.status(404).json({ error: `No users found with role ${role}` });
        }

        // Collect FCM tokens and user IDs
        const tokens = [];
        const userIds = [];
        usersSnapshot.forEach(doc => {
          const userData = doc.data();
          if (userData.fcmToken) {
            tokens.push(userData.fcmToken);
            userIds.push(doc.id);
          }
        });

        if (tokens.length === 0) {
          return res.status(400).json({ error: `No users with FCM tokens for role ${role}` });
        }

        // Prepare notification
        const notification = { title, body };
        const cleanData = data
          ? Object.fromEntries(Object.entries(data).filter(([_, v]) => v !== undefined))
          : {};

        let response;
        if (role === 'admin') {
          // Send to all admins as a group (multicast)
          const message = {
            notification,
            data: cleanData,
            tokens,
            android: {
              notification: {
                channelId: 'general_notifications',
                priority: 'high',
                defaultSound: false,
                sound: 'suyanotification',
                defaultVibrateTimings: true,
                icon: 'ic_launcher',
                color: '#FF6B35',
              }
            },
            apns: {
              payload: {
                aps: {
                  sound: 'suyanotification.wav',
                  badge: 1
                }
              }
            }
          };
          response = await admin.messaging().sendMulticast(message);
          // Remove invalid tokens for admins
          if (response.failureCount > 0) {
            for (let i = 0; i < response.responses.length; i++) {
              const resp = response.responses[i];
              if (!resp.success && resp.error?.code === 'messaging/registration-token-not-registered') {
                await removeInvalidFcmToken(userIds[i]);
              }
            }
          }
        } else {
          // Send to each user individually
          response = [];
          for (let i = 0; i < tokens.length; i++) {
            const message = {
              notification,
              data: cleanData,
              token: tokens[i],
              android: {
                notification: {
                  channelId: 'general_notifications',
                  priority: 'high',
                  defaultSound: false,
                  sound: 'suyanotification',
                  defaultVibrateTimings: true,
                  icon: 'ic_launcher',
                  color: '#FF6B35',
                }
              },
              apns: {
                payload: {
                  aps: {
                    sound: 'suyanotification.wav',
                    badge: 1
                  }
                }
              }
            };
            try {
              const resp = await admin.messaging().send(message);
              response.push({ userId: userIds[i], success: true, messageId: resp });
            } catch (err) {
              if (err.code === 'messaging/registration-token-not-registered') {
                await removeInvalidFcmToken(userIds[i]);
              }
              response.push({ userId: userIds[i], success: false, error: err.message });
            }
          }
        }

        // Store notification in Firestore - create individual documents for each user
        for (const userId of userIds) {
          const userDoc = await admin.firestore().collection('users').doc(userId).get();
          const userRole = userDoc.exists ? userDoc.data().role || 'user' : 'user';
          
          await admin.firestore().collection('notifications').add({
            title,
            body,
            data: cleanData,
            recipients: [userId], // legacy
            recipientId: userId,
            recipientRole: userRole,
            sentAt: admin.firestore.FieldValue.serverTimestamp(),
            sentAtLocal: new Date(), // fallback for immediate ordering
            type: cleanData.type || 'general',
            status: 'sent'
          });
        }

        return res.status(200).json({
          success: true,
          sentTo: tokens.length,
          message: `Notification sent to all users with role ${role}`,
          response
        });
      } catch (error) {
        console.error('Notification send to role failed:', error, error?.stack, JSON.stringify(error));
        return res.status(500).json({ error: error.message || 'Notification send error' });
      }
    });
  });

// Cloud Function to send notification to user when admin updates order status or pricing
// DISABLED: Using manual notification triggers instead of automatic Cloud Functions
// exports.sendOrderUpdateNotification = functions.firestore
//   .document('orders/{orderId}')
//   .onUpdate(async (change, context) => {
//     try {
//       const before = change.before.data();
//       const after = change.after.data();
//       const orderId = context.params.orderId;

//       // Only notify if status or pricing.finalPrice changed
//       const statusChanged = before.status !== after.status;
//       const priceChanged = (before.pricing?.finalPrice !== after.pricing?.finalPrice);
//       if (!statusChanged && !priceChanged) {
//         return null;
//       }

//       // Get user info
//       const userId = after.userId;
//       if (!userId) return null;
//       const userDoc = await admin.firestore().collection('users').doc(userId).get();
//       if (!userDoc.exists) return null;
//       const userData = userDoc.data();
//       if (!userData.fcmToken) return null;

//       // Prepare notification content
//       let title = 'Order Update';
//       let body = `Your order #${after.orderId || orderId} has been updated.`;
//       if (statusChanged && priceChanged) {
//         body = `Order status: ${after.status}, New Price: ₹${after.pricing?.finalPrice}`;
//       } else if (statusChanged) {
//         body = `Order status updated to: ${after.status}`;
//       } else if (priceChanged) {
//         body = `Order price updated to: ₹${after.pricing?.finalPrice}`;
//       }

//       const notificationData = {
//         orderId: orderId,
//         type: 'order_update',
//         status: after.status,
//         finalPrice: after.pricing?.finalPrice,
//         click_action: 'FLUTTER_NOTIFICATION_CLICK',
//       };

//       // Send FCM notification
//       const message = {
//         notification: { title, body },
//         data: Object.fromEntries(Object.entries(notificationData).map(([k, v]) => [k, v == null ? '' : String(v)])),
//         token: userData.fcmToken,
//         android: {
//           notification: {
//             channelId: 'general_notifications',
//             priority: 'high',
//             defaultSound: true,
//             defaultVibrateTimings: true,
//             icon: 'ic_launcher',
//             color: '#FF6B35'
//           }
//         },
//         apns: {
//           payload: {
//             aps: {
//               sound: 'default',
//               badge: 1
//             }
//           }
//         }
//       };
//       await admin.messaging().send(message);

//       // Write notification to Firestore
//       await admin.firestore().collection('notifications').add({
//         title,
//         body,
//         data: notificationData,
//         recipients: [userId],
//         recipientId: userId,
//         recipientRole: 'user',
//         sentAt: admin.firestore.FieldValue.serverTimestamp(),
//         type: 'order_update',
//         status: 'sent'
//       });

//       return { success: true };
//     } catch (error) {
//       console.error('Error sending order update notification:', error);
//       return { error: error.message };
//     }
//   });

// Cloud Function to send notification to user when admin updates laptop order status or pricing
// DISABLED: Using manual notification triggers instead of automatic Cloud Functions
// exports.sendLaptopOrderUpdateNotification = functions.firestore
//   .document('laptopOrders/{orderId}')
//   .onUpdate(async (change, context) => {
//     try {
//       const before = change.before.data();
//       const after = change.after.data();
//       const orderId = context.params.orderId;

//       // Only notify if status or pricing.finalPrice changed
//       const statusChanged = before.status !== after.status;
//       const priceChanged = (before.pricing?.finalPrice !== after.pricing?.finalPrice);
//       if (!statusChanged && !priceChanged) {
//         return null;
//       }

//       // Get user info
//       const userId = after.userId;
//       if (!userId) return null;
//       const userDoc = await admin.firestore().collection('users').doc(userId).get();
//       if (!userDoc.exists) return null;
//       const userData = userDoc.data();
//       if (!userData.fcmToken) return null;

//       // Prepare notification content
//       let title = 'Laptop Order Update';
//       let body = `Your laptop order #${after.orderId || orderId} has been updated.`;
//       if (statusChanged && priceChanged) {
//         body = `Order status: ${after.status}, New Price: ₹${after.pricing?.finalPrice}`;
//       } else if (statusChanged) {
//         body = `Order status updated to: ${after.status}`;
//       } else if (priceChanged) {
//         body = `Order price updated to: ₹${after.pricing?.finalPrice}`;
//       }

//       const notificationData = {
//         orderId: orderId,
//         type: 'order_update',
//         orderCategory: 'laptop',
//         status: after.status,
//         finalPrice: after.pricing?.finalPrice,
//         click_action: 'FLUTTER_NOTIFICATION_CLICK',
//       };

//       // Send FCM notification
//       const message = {
//         notification: { title, body },
//         data: Object.fromEntries(Object.entries(notificationData).map(([k, v]) => [k, v == null ? '' : String(v)])),
//         token: userData.fcmToken,
//         android: {
//           notification: {
//             channelId: 'general_notifications',
//             priority: 'high',
//             defaultSound: true,
//             defaultVibrateTimings: true,
//             icon: 'ic_launcher',
//             color: '#FF6B35'
//           }
//         },
//         apns: {
//           payload: {
//             aps: {
//               sound: 'default',
//               badge: 1
//             }
//           }
//         }
//       };
//       await admin.messaging().send(message);

//       // Write notification to Firestore
//       await admin.firestore().collection('notifications').add({
//         title,
//         body,
//         data: notificationData,
//         recipients: [userId],
//         recipientId: userId,
//         recipientRole: 'user',
//         sentAt: admin.firestore.FieldValue.serverTimestamp(),
//         type: 'order_update',
//         status: 'sent'
//       });

//       return { success: true };
//     } catch (error) {
//       console.error('Error sending laptop order update notification:', error);
//       return { error: error.message };
//     }
//   });
