import firestore from '@react-native-firebase/firestore';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { ToastAndroid, Platform } from 'react-native';
import storage from '@react-native-firebase/storage';
import { getAllAdminUserIdsWithFcm, sendNotificationToMultipleUsers, sendNotificationToUser, sendOrderUpdateNotification, sendAdminOrderUpdateNotification } from './notificationApi';

// Cache for laptop orders
const cache = {
  laptopOrders: new Map(),
  userLaptopOrders: new Map(),
  ttl: 5 * 60 * 1000, // 5 minutes cache TTL

  set: function (key, value, category = 'laptopOrders') {
    const store = this[category];
    if (!store) return;
    store.set(key, { value, timestamp: Date.now() });
  },
  get: function (key, category = 'laptopOrders') {
    const store = this[category];
    if (!store) return null;
    const cached = store.get(key);
    if (!cached) return null;
    if (Date.now() - cached.timestamp > this.ttl) {
      store.delete(key);
      return null;
    }
    return cached.value;
  },
  invalidate: function (category = 'laptopOrders') {
    if (this[category]) {
      this[category].clear();
    }
  }
};

const laptopOrderCache = {
  data: null,
  timestamp: 0,
  ttl: 30 * 1000 // 30 seconds TTL
};

// Helper to upload a single laptop image
export async function uploadLaptopImage(uri, orderId, index) {
  const reference = storage().ref(`laptop-images/${orderId}_${index}_${Date.now()}.jpg`);
  // Ensure URI is a clean native path for putFile
  const cleanUri = Platform.OS === 'ios' ? uri.replace('file://', '') : uri;
  await reference.putFile(cleanUri);
  return await reference.getDownloadURL();
}

export async function placeLaptopOrder(orderData) {
  try {
    // Check if user already has a pending laptop order for the same model
    const existingOrderCheck = await firestore()
      .collection('laptopOrders')
      .where('userId', '==', orderData.userId)
      .where('model', '==', orderData.model)
      .where('status', '==', 'pending')
      .limit(1)
      .get();

    if (!existingOrderCheck.empty) {
      throw new Error('You already have a pending laptop order for this device. Please wait for the current order to be processed.');
    }

    // Additional check: prevent orders created within last 2 minutes for same user/model
    const recentOrderCheck = await firestore()
      .collection('laptopOrders')
      .where('userId', '==', orderData.userId)
      .where('model', '==', orderData.model)
      .where('createdAt', '>', firestore.Timestamp.fromDate(new Date(Date.now() - 2 * 60 * 1000))) // Last 2 minutes
      .limit(1)
      .get();

    if (!recentOrderCheck.empty) {
      throw new Error('A recent laptop order for this device is being processed. Please wait a moment before trying again.');
    }

    // Generate orderId with better uniqueness
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000);
    const orderId = `LAPORD${timestamp}${randomSuffix}`;

    // Validate data
    if (!orderData.model || !orderData.userId) {
      throw new Error('Missing required fields');
    }

    // Check if orderId already exists (double-check uniqueness)
    const orderIdCheck = await firestore()
      .collection('laptopOrders')
      .where('orderId', '==', orderId)
      .limit(1)
      .get();

    if (!orderIdCheck.empty) {
      // If orderId exists, generate a new one
      const newTimestamp = Date.now();
      const newRandomSuffix = Math.floor(Math.random() * 10000);
      const newOrderId = `LAPORD${newTimestamp}${newRandomSuffix}`;
      orderData.orderId = newOrderId;
    } else {
      orderData.orderId = orderId;
    }

    let uploadedImageUrls = [];
    if (orderData.deviceImages && orderData.deviceImages.length > 0) {
      uploadedImageUrls = await Promise.all(
        (orderData.deviceImages || [])
          .filter(img => img && typeof img === 'object' && img.path)
          .map((image, index) => uploadLaptopImage(image.path, orderData.orderId, index))
      );
    }
    
    // Remove deviceImages from selections if present
    if (orderData.defectDetails?.selections) {
      delete orderData.defectDetails.selections.deviceImages;
    }

    // Prepare questions array with question text and answer
    let questions = [];
    if (orderData.questionsList && orderData.answers) {
      questions = orderData.questionsList.map(q => ({
        id: q.id,
        question: q.question,
        answer: orderData.answers[q.id]
      }));
    } else if (orderData.answers) {
      questions = Object.entries(orderData.answers).map(([id, answer]) => ({ id, answer }));
    }

    const pricing = {
      basePrice: orderData.basePrice ?? 0,
      deductions: orderData.deductions ?? 0,
      bonuses: orderData.bonuses ?? 0,
      finalPrice: orderData.finalPrice ?? 0,
      modifiedByAdmin: false
    };

    const order = {
      orderId: orderData.orderId,
      createdAt: firestore.FieldValue.serverTimestamp(),
      status: 'pending',
      userId: orderData.userId ?? null,
      model: orderData.model ?? '',
      specs: orderData.specs ?? {},
      defects: orderData.defects ?? [],
      answers: orderData.answers ?? {},
      questions, // All questions with text and selected answer
      pricing,   // Pricing object for admin updates
      priceBreakdown: orderData.priceBreakdown ?? [],
      marketComparison: orderData.marketComparison ?? {},
      deviceImages: uploadedImageUrls ?? [],
      storeId: orderData.storeId ?? '', // <-- add storeId
      phoneNumber: orderData.phoneNumber ?? '', // <-- Store phoneNumber
    };

    // Create the order document
    const docRef = await firestore().collection('laptopOrders').add(order);
    
    ToastAndroid.show('Laptop order placed successfully', ToastAndroid.SHORT);
    
    // Notify admins after laptop order creation
    try {
      const adminIds = await getAllAdminUserIdsWithFcm();
      if (adminIds.length > 0) {
        const price = order.pricing?.finalPrice || order.pricing?.basePrice || 0;
        await sendNotificationToMultipleUsers({
          userIds: adminIds,
          title: 'New Laptop Order Received! 💻',
          body: `Laptop Order #${order.orderId} - ${order.model} - ₹${price.toLocaleString('en-IN')}`,
          data: {
            orderId: docRef.id,
            orderNumber: order.orderId,
            modelName: order.model,
            price: String(price),
            orderCategory: 'laptop',
            type: 'new_order',
            storeId: order.storeId
          },
          role: 'admin'
        });
        console.log(`[placeLaptopOrder] Admin notification sent to ${adminIds.length} admins for laptop order ${order.orderId}`);
      } else {
        console.log('[placeLaptopOrder] No admin users with FCM tokens found');
      }
    } catch (notifyErr) {
      console.warn('Failed to send admin notification:', notifyErr);
    }
    
    return { ...order, id: docRef.id };
  } catch (error) {
    console.error('Error creating laptop order:', error);
    
    // More specific error messages
    if (error.message.includes('Laptop order already exists')) {
      ToastAndroid.show('Laptop order already exists for this device', ToastAndroid.SHORT);
    } else if (error.message.includes('already have a pending laptop order')) {
      ToastAndroid.show('You already have a pending laptop order for this device', ToastAndroid.SHORT);
    } else {
      ToastAndroid.show('Failed to place laptop order: ' + error.message, ToastAndroid.SHORT);
    }
    
    throw error;
  }
}

export async function getLaptopOrderById(orderId) {
  const cached = cache.get(orderId);
  if (cached) return cached;
  const doc = await firestore().collection('laptopOrders').doc(orderId).get();
  const order = { id: doc.id, ...doc.data() };
  cache.set(orderId, order);
  return order;
}

export async function getLaptopOrders() {
  try {
    // Return cached data if valid
    if (laptopOrderCache.data && Date.now() - laptopOrderCache.timestamp < laptopOrderCache.ttl) {
      return laptopOrderCache.data;
    }

    const snapshot = await firestore()
      .collection('laptopOrders')
      .orderBy('createdAt', 'desc')
      .get();

    const orders = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Update cache
    laptopOrderCache.data = orders;
    laptopOrderCache.timestamp = Date.now();

    return orders;
  } catch (error) {
    console.error('Error fetching laptop orders:', error);
    return [];
  }
}

export async function getUserLaptopOrders(userId) {
  if (!userId) throw new Error('User ID is required');
  const cached = cache.get(userId, 'userLaptopOrders');
  if (cached) return cached;
  try {
    const snapshot = await firestore()
      .collection('laptopOrders')
      .where('userId', '==', userId)
      .get();
    const orders = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(0);
        return dateB - dateA;
      });
    cache.set(userId, orders, 'userLaptopOrders');
    return orders;
  } catch (error) {
    console.error('Error fetching user laptop orders:', error);
    throw error;
  }
}

export async function deleteLaptopOrder(orderId, userId) {
  if (!orderId || !userId) throw new Error('Order ID and User ID are required');
  try {
    const orderDoc = await firestore().collection('laptopOrders').doc(orderId).get();
    if (!orderDoc.exists) {
      throw new Error('Order not found');
    }
    if (orderDoc.data().userId !== userId) {
      throw new Error('Unauthorized to delete this order');
    }
    await firestore().collection('laptopOrders').doc(orderId).delete();
    cache.invalidate('laptopOrders');
    cache.invalidate('userLaptopOrders');
    return true;
  } catch (error) {
    console.error('Error deleting laptop order:', error);
    throw error;
  }
}

// Admin update for laptop orders (no userId required, allows status/price update)
export async function adminUpdateLaptopOrder(orderId, updateData) {
  if (!orderId) throw new Error('Order ID is required');
  try {
    const orderDoc = await firestore().collection('laptopOrders').doc(orderId).get();
    if (!orderDoc.exists) {
      throw new Error('Order not found');
    }

    const orderData = orderDoc.data();
    const oldPrice = orderData.pricing?.finalPrice || 0;
    const oldStatus = orderData.status || 'pending';

    await firestore().collection('laptopOrders').doc(orderId).update({
      ...updateData,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });
    cache.invalidate('laptopOrders');
    cache.invalidate('userLaptopOrders');

    // Send detailed notification based on what was updated
    try {
      const newPrice = updateData.pricing?.finalPrice;
      const newStatus = updateData.status;
      
      let updateType = 'general';
      let updateDetails = {};

      if (newPrice !== undefined && newStatus !== undefined) {
        updateType = 'price_and_status';
        updateDetails = {
          oldPrice,
          newPrice,
          oldStatus,
          newStatus
        };
      } else if (newPrice !== undefined) {
        updateType = 'price';
        updateDetails = {
          oldPrice,
          newPrice
        };
      } else if (newStatus !== undefined) {
        updateType = 'status';
        updateDetails = {
          oldStatus,
          newStatus
        };
      }

      const userId = orderData.userId;
      if (userId) {
        await sendOrderUpdateNotification({
          userId,
          orderId,
          orderNumber: orderData.orderId,
          modelName: orderData.model,
          updateType,
          updateDetails,
          orderCategory: 'laptop',
          role: 'user'
        });
      }

      // Removed admin-to-admin notifications as requested
    } catch (notifyErr) {
      console.warn('Failed to send detailed user notification:', notifyErr);
    }

    return true;
  } catch (error) {
    if (error.code === 'firestore/not-found') {
      console.error('Laptop order not found:', error);
      throw new Error('Laptop order not found');
    }
    console.error('Error updating laptop order (admin):', error);
    throw error;
  }
}

// Optionally, update updateLaptopOrder to allow admin update if userId is not provided
export async function updateLaptopOrder(orderId, userId, updateData) {
  if (!orderId) throw new Error('Order ID is required');
  try {
    const orderDoc = await firestore().collection('laptopOrders').doc(orderId).get();
    if (!orderDoc.exists) {
      throw new Error('Order not found');
    }
    if (userId && orderDoc.data().userId !== userId) {
      throw new Error('Unauthorized to update this order');
    }
    await firestore().collection('laptopOrders').doc(orderId).update({
      ...updateData,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });
    cache.invalidate('laptopOrders');
    cache.invalidate('userLaptopOrders');
    // Notify user after user update (if needed)
    try {
      const notifyUserId = userId || orderDoc.data().userId;
      if (notifyUserId) {
        await sendNotificationToUser({
          userId: notifyUserId,
          title: 'Laptop Order Updated',
          body: `Your laptop order #${orderDoc.data().orderId || orderId} has been updated.`,
          data: {
            model: orderDoc.data().model,
            orderNumber: orderDoc.data().orderId,
            orderCategory: 'laptop',
            type: 'order_update'
          },
          role: 'user'
        });
      }
    } catch (notifyErr) {
      console.warn('Failed to send user notification:', notifyErr);
    }
    return true;
  } catch (error) {
    if (error.code === 'firestore/not-found') {
      console.error('Laptop order not found:', error);
      throw new Error('Laptop order not found');
    }
    console.error('Error updating laptop order:', error);
    throw error;
  }
}

// Make generateLaptopInvoice synchronous
export function generateLaptopInvoice(order) {
  const date = order.createdAt?.toDate?.() || new Date();
  const pricing = order.pricing || {};
  const specsString = order.specs ? Object.entries(order.specs).map(([k, v]) => `${k.toUpperCase()}: ${v}`).join(' | ') : '';
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif; margin: 0; padding: 40px; color: #333; }
        .invoice-container { max-width: 800px; margin: 0 auto; border: 1px solid #e0e0e0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); background: #fff; border-radius: 8px; overflow: hidden; }
        .header { background: #232F3E; color: white; padding: 20px; text-align: center; }
        .logo-text { font-size: 40px; font-weight: bold; background: linear-gradient(90deg, #FFD700, #232F3E 80%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; text-fill-color: transparent; margin-bottom: 10px; letter-spacing: 2px; }
        .invoice-title { font-size: 28px; margin: 10px 0; color: white; }
        .invoice-meta { color: #eee; font-size: 14px; margin-top: 10px; }
        .content { padding: 30px; }
        .section { margin-bottom: 30px; border: 1px solid #eee; border-radius: 8px; padding: 20px; }
        .section-title { color: #232F3E; font-size: 18px; font-weight: 600; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #eee; }
        .product-details { display: flex; align-items: center; margin: 15px 0; }
        .product-image { width: 80px; height: 80px; object-fit: contain; border: 1px solid #eee; border-radius: 4px; padding: 5px; }
        .product-info { margin-left: 20px; }
        .product-name { font-size: 16px; font-weight: 600; color: #232F3E; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
        .amount-table { width: 100%; margin-top: 20px; }
        .amount-table td { padding: 8px 12px; }
        .total-row { font-weight: 600; font-size: 16px; background: #f8f9fa; border-top: 2px solid #eee; }
        .price-value { text-align: right; }
        .status-badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 12px; color: white; background: #757575; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #666; font-size: 12px; }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #eee; }
      </style>
    </head>
    <body>
      <div class="invoice-container">
        <div class="header">
          <div class="logo-text">Suya Mobiles</div>
          <h1 class="invoice-title">Tax Invoice</h1>
          <div class="invoice-meta">
            <div>Order #${order.orderId}</div>
            <div>Date: ${date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
          </div>
        </div>
        <div class="content">
          <div class="section">
            <div class="section-title">Order Information</div>
            <div class="info-row">
              <span>Order Status</span>
              <span class="status-badge">${order.status}</span>
            </div>
            <div class="info-row">
              <span>Order Date</span>
              <span>${date.toLocaleString()}</span>
            </div>
            <div class="info-row">
              <span>Store ID</span>
              <span>${order.storeId || '-'}</span>
            </div>
          </div>
          <div class="section">
            <div class="section-title">Product Details</div>
            <div class="product-details">
              <div class="product-info">
                <div class="product-name">${order.model}</div>
                <div>Specs: ${specsString}</div>
                <div>Quantity: 1</div>
              </div>
            </div>
          </div>
          <div class="section">
            <div class="section-title">Price Details</div>
            <table class="amount-table">
              <tr>
                <td>Base Price</td>
                <td class="price-value">₹${pricing.basePrice?.toLocaleString?.() || pricing.basePrice || 0}</td>
              </tr>
              <tr>
                <td>Deductions</td>
                <td class="price-value">-₹${pricing.deductions?.toLocaleString?.() || pricing.deductions || 0}</td>
              </tr>
              <tr>
                <td>Bonuses</td>
                <td class="price-value">+₹${pricing.bonuses?.toLocaleString?.() || pricing.bonuses || 0}</td>
              </tr>
              <tr class="total-row">
                <td>Final Price</td>
                <td class="price-value">₹${pricing.finalPrice?.toLocaleString?.() || pricing.finalPrice || 0}</td>
              </tr>
            </table>
          </div>
          <div class="footer">
            <p>This is a computer generated invoice. No signature is required.</p>
            <p>For any queries, please contact our support at support@suyamobiles.com</p>
            <p>© ${new Date().getFullYear()} SUYA MOBILES. All rights reserved.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

export async function shareLaptopInvoice(filePath) {
  try {
    await Share.open({
      url: `file://${filePath}`,
      type: 'application/pdf',
    });
  } catch (error) {
    console.error('Error sharing laptop invoice:', error);
    throw error;
  }
}

// In downloadLaptopInvoice, call generateLaptopInvoice(order) synchronously (no await)
export async function downloadLaptopInvoice(orderId) {
  try {
    const order = await getLaptopOrderById(orderId);
    if (!order) throw new Error('Order not found');
    const htmlString = generateLaptopInvoice(order);
    const options = {
      html: htmlString,
      fileName: `SUYA_Laptop_Invoice_${order.orderId}.pdf`,
      directory: 'Download',
    };
    const file = await RNHTMLtoPDF.convert(options);
    if (!file?.filePath) throw new Error('Failed to generate PDF');
    ReactNativeBlobUtil.android.addCompleteDownload({
      title: 'Laptop Invoice Downloaded',
      description: `Invoice for laptop order #${order.orderId}`,
      mime: 'application/pdf',
      path: file.filePath,
      showNotification: true,
    });
    return file.filePath;
  } catch (error) {
    console.error('Error downloading laptop invoice:', error);
    ToastAndroid.show('Failed to download laptop invoice', ToastAndroid.SHORT);
    throw error;
  }
}

// Admin delete for laptop orders (no userId required)
export async function adminDeleteLaptopOrder(orderId) {
  if (!orderId) throw new Error('Order ID is required');
  try {
    const orderDoc = await firestore().collection('laptopOrders').doc(orderId).get();
    if (!orderDoc.exists) {
      throw new Error('Order not found');
    }
    const order = orderDoc.data();
    // Delete device images from storage if present
    if (order.deviceImages && Array.isArray(order.deviceImages)) {
      for (const url of order.deviceImages) {
        if (url) {
          try {
            // Try to delete by URL (if it's a Firebase Storage URL)
            await storage().refFromURL(url).delete();
          } catch (err) {
            // Ignore if not found or not a valid storage URL
          }
        }
      }
    }
    await firestore().collection('laptopOrders').doc(orderId).delete();
    cache.invalidate('laptopOrders');
    cache.invalidate('userLaptopOrders');
    return true;
  } catch (error) {
    console.error('Error deleting laptop order (admin):', error);
    throw error;
  }
}