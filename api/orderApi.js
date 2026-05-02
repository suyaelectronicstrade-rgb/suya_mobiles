import firestore from '@react-native-firebase/firestore';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { ToastAndroid, Platform } from 'react-native';
import storage from '@react-native-firebase/storage';
import { getAllAdminUserIdsWithFcm, sendNotificationToMultipleUsers, sendOrderUpdateNotification } from './notificationApi';

// Add cache implementation at the top after imports
const cache = {
  orders: new Map(),
  userOrders: new Map(),
  ttl: 5 * 60 * 1000, // 5 minutes cache TTL

  set: function (key, value, category = 'orders') {
    const store = this[category];
    if (!store) return;

    store.set(key, {
      value,
      timestamp: Date.now()
    });
  },

  get: function (key, category = 'orders') {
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

  invalidate: function (category = 'orders') {
    if (this[category]) {
      this[category].clear();
    }
  }
};

const orderCache = {
  mobile: { data: null, timestamp: 0 },
  tablet: { data: null, timestamp: 0 },
  ttl: 30 * 1000 // 30 seconds TTL for orders
};

// Helper to upload a single device image
export async function uploadDeviceImage(uri, orderId, index) {
  const reference = storage().ref(`device-images/${orderId}_${index}_${Date.now()}.jpg`);
  // Ensure URI is a clean native path for putFile
  const cleanUri = Platform.OS === 'ios' ? uri.replace('file://', '') : uri;
  await reference.putFile(cleanUri);
  return await reference.getDownloadURL();
}

export async function placeOrder(orderData) {
  try {
    const { deviceType = 'mobile' } = orderData;
    const collectionName = deviceType === 'tablet' ? 'tabletorders' : 'orders';
    const prefix = deviceType === 'tablet' ? 'TAB' : 'ORD';
    const counterDocId = deviceType === 'tablet' ? 'tablet' : 'mobile';
    const requestId = orderData.clientRequestId?.trim?.() || null;
    const ordersRef = firestore().collection(collectionName);
    const orderDocRef = requestId ? ordersRef.doc(requestId) : ordersRef.doc();

    // Validate data
    if (!orderData.modelId || !orderData.userId) {
      throw new Error('Missing required fields');
    }

    // Idempotency guard: return existing order for retried submissions
    if (requestId) {
      const existingOrderDoc = await orderDocRef.get();
      if (existingOrderDoc.exists) {
        const existingOrder = existingOrderDoc.data();
        return { ...existingOrder, id: existingOrderDoc.id };
      }
    }

    // Upload images first if they exist
    let uploadedImageUrls = [];
    if (orderData.deviceImages && orderData.deviceImages.length > 0) {
      uploadedImageUrls = await Promise.all(
        (orderData.deviceImages || [])
          .filter(img => img && typeof img === 'object' && img.path) // Only valid image objects
          .map((image, index) => uploadDeviceImage(image.path, orderDocRef.id, index))
      );
    }

    // Remove deviceImages from selections to avoid saving local paths/objects/nulls
    if (orderData.defectDetails?.selections) {
      delete orderData.defectDetails.selections.deviceImages;
    }

    const transactionResult = await firestore().runTransaction(async (transaction) => {
      const existingOrderDoc = await transaction.get(orderDocRef);
      if (existingOrderDoc.exists) {
        return {
          wasExisting: true,
          id: existingOrderDoc.id,
          order: existingOrderDoc.data(),
        };
      }

      const counterRef = firestore().collection('orderCounters').doc(counterDocId);
      const counterDoc = await transaction.get(counterRef);
      const lastSequence = counterDoc.exists ? Number(counterDoc.data()?.lastSequence || 0) : 0;
      const nextSequence = lastSequence + 1;
      const nextOrderNumber = `${prefix}${String(nextSequence).padStart(6, '0')}`;

      const order = {
        orderId: nextOrderNumber,
        sequenceNumber: nextSequence,
        createdAt: firestore.FieldValue.serverTimestamp(),
        status: orderData.status || 'pending',
        // Basic info
        userId: orderData.userId ?? null,
        modelId: orderData.modelId ?? null,
        brandId: orderData.brandId ?? null,
        variantId: orderData.variantId ?? null,
        modelName: orderData.modelName ?? '',
        variant: orderData.variant ?? {},
        image: orderData.image ?? '',
        storeId: orderData.storeId ?? '',
        phoneNumber: orderData.phoneNumber ?? '',
        clientRequestId: requestId,

        // Device condition details
        deviceCondition: {
          ...orderData.defectDetails,
          manualDefectMessage: orderData.defectDetails?.manualDefectMessage || orderData.manualDefectMessage || ''
        },

        // Price information
        pricing: {
          basePrice: Number(orderData.estimatedPrice ?? 0) || 0,
          deductions: Number(orderData.defectDetails?.deductions ?? 0) || 0,
          bonuses: Number(orderData.defectDetails?.bonuses ?? 0) || 0,
          finalPrice: Number(orderData.defectDetails?.finalPrice ?? 0) || 0,
          modifiedByAdmin: orderData.modifiedByAdmin ?? false
        },

        // Metadata for quick access
        metadata: {
          hasWarranty: orderData.defectDetails?.selections?.warranty ?? false,
          hasGSTBill: orderData.defectDetails?.selections?.gst_bill ?? false,
          hasOriginalBox: orderData.defectDetails?.selections?.original_box ?? false,
          hasOriginalCharger: orderData.defectDetails?.selections?.original_charger ?? false,
          totalDefects: orderData.defectDetails?.statistics?.total ?? 0,
          defectTypes: {
            screenIssues: orderData.defectDetails?.statistics?.screenIssues ?? 0,
            bodyIssues: orderData.defectDetails?.statistics?.bodyIssues ?? 0,
            functionalIssues: orderData.defectDetails?.statistics?.functionalIssues ?? 0
          }
        },

        // Add device images (only Firebase URLs)
        deviceImages: uploadedImageUrls ?? [],
        deviceType,
      };

      transaction.set(orderDocRef, order);
      transaction.set(counterRef, {
        lastSequence: nextSequence,
        updatedAt: firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      return {
        wasExisting: false,
        id: orderDocRef.id,
        order,
      };
    });

    if (transactionResult.wasExisting) {
      return { ...transactionResult.order, id: transactionResult.id };
    }

    ToastAndroid.show('Order placed successfully', ToastAndroid.SHORT);

    // Notify admins after order creation
    try {
      const adminIds = await getAllAdminUserIdsWithFcm();
      if (adminIds.length > 0) {
        const price = transactionResult.order.pricing?.finalPrice || transactionResult.order.pricing?.basePrice || 0;
        const deviceEmoji = deviceType === 'tablet' ? '📱' : '📱';
        const deviceTypeLabel = deviceType === 'tablet' ? 'Tablet' : 'Mobile';
        await sendNotificationToMultipleUsers({
          userIds: adminIds,
          title: `New ${deviceTypeLabel} Order Received! ${deviceEmoji}`,
          body: `Order #${transactionResult.order.orderId} - ${transactionResult.order.modelName} - ₹${price.toLocaleString('en-IN')}`,
          data: {
            orderId: transactionResult.id,
            orderNumber: transactionResult.order.orderId,
            modelName: transactionResult.order.modelName,
            price: String(price),
            orderCategory: deviceType,
            type: 'new_order',
            storeId: transactionResult.order.storeId
          },
          role: 'admin'
        });
        console.log(`[placeOrder] Admin notification sent to ${adminIds.length} admins for order ${transactionResult.order.orderId}`);
      } else {
        console.log('[placeOrder] No admin users with FCM tokens found');
      }
    } catch (notifyErr) {
      console.warn('Failed to send admin notification:', notifyErr);
    }

    return { ...transactionResult.order, id: transactionResult.id };
  } catch (error) {
    console.error('Error creating order:', error);
    ToastAndroid.show('Failed to place order: ' + error.message, ToastAndroid.SHORT);
    throw error;
  }
}

export async function getOrderById(orderId, deviceType = 'mobile') {
  const collectionName = deviceType === 'tablet' ? 'tabletorders' : 'orders';
  const cacheKey = `${deviceType}_${orderId}`;

  // Check cache first
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const doc = await firestore().collection(collectionName).doc(orderId).get();
  const order = { id: doc.id, ...doc.data() };

  // Cache the result
  cache.set(cacheKey, order);
  return order;
}

export async function generateInvoice(order) {
  const htmlContent = `
    <html>
      <body>
        <h1>Invoice for Order ${order.orderId}</h1>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
        <p><strong>Order ID:</strong> ${order.orderId}</p>
        <p><strong>Model:</strong> ${order.modelName}</p>
        <p><strong>Variant:</strong> ${order.variant?.storage}</p>
        <p><strong>Estimated Value:</strong> ₹${order.estimatedPrice}</p>
      </body>
    </html>
  `;

  try {
    const options = {
      html: htmlContent,
      fileName: `invoice_${order.orderId}`,
      directory: 'Documents',
    };

    const file = await RNHTMLtoPDF.convert(options);
    return file.filePath;
  } catch (error) {
    console.error('Error generating invoice:', error);
    throw error;
  }
}

export async function shareInvoice(filePath) {
  try {
    await Share.open({
      url: `file://${filePath}`,
      type: 'application/pdf',
    });
  } catch (error) {
    console.error('Error sharing invoice:', error);
    throw error;
  }
}

export async function downloadInvoice(orderId, deviceType = 'mobile') {
  try {
    const order = await getOrderById(orderId, deviceType);
    if (!order) throw new Error('Order not found');

    const deviceLabel = deviceType === 'tablet' ? 'Tablet' : 'Mobile';
    const options = {
      html: generateInvoiceHTML(order, deviceType),
      fileName: `SUYA_${deviceLabel}_Invoice_${order.orderId}.pdf`,
      directory: 'Download',
    };

    const file = await RNHTMLtoPDF.convert(options);
    if (!file?.filePath) throw new Error('Failed to generate PDF');

    // Show notification
    ReactNativeBlobUtil.android.addCompleteDownload({
      title: `${deviceLabel} Invoice Downloaded`,
      description: `Invoice for order #${order.orderId}`,
      mime: 'application/pdf',
      path: file.filePath,
      showNotification: true,
    });
    return file.filePath;
  } catch (error) {
    console.error('Error downloading invoice:', error);
    ToastAndroid.show('Failed to download invoice', ToastAndroid.SHORT);
    throw error;
  }
}

export async function getOrders(deviceType = 'mobile') {
  try {
    const cache = orderCache[deviceType];

    // Return cached data if valid
    if (cache?.data && Date.now() - cache.timestamp < orderCache.ttl) {
      return cache.data;
    }

    const collectionName = deviceType === 'tablet' ? 'tabletorders' : 'orders';

    const snapshot = await firestore()
      .collection(collectionName)
      .orderBy('createdAt', 'desc')
      .get();

    const orders = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Update cache
    orderCache[deviceType] = {
      data: orders,
      timestamp: Date.now()
    };

    return orders;
  } catch (error) {
    console.error(`Error fetching ${deviceType} orders:`, error);
    return [];
  }
}

export async function getUserOrders(userId, deviceType = 'mobile') {
  if (!userId) throw new Error('User ID is required');
  const collectionName = deviceType === 'tablet' ? 'tabletorders' : 'orders';
  const cacheKey = `${deviceType}_${userId}`;

  // Check cache
  const cached = cache.get(cacheKey, 'userOrders');
  if (cached) return cached;

  try {
    const snapshot = await firestore()
      .collection(collectionName)
      .where('userId', '==', userId)
      .get();

    // Sort the results in memory and add deviceType
    const orders = snapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data(),
        deviceType // Add deviceType to each order
      }))
      .sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(0);
        return dateB - dateA;
      });

    // Cache the results
    cache.set(cacheKey, orders, 'userOrders');
    return orders;
  } catch (error) {
    console.error('Error fetching user orders:', error);
    throw error;
  }
}

export async function deleteOrder(orderId, userId) {
  if (!orderId || !userId) throw new Error('Order ID and User ID are required');

  try {
    const orderDoc = await firestore().collection('orders').doc(orderId).get();

    if (!orderDoc.exists) {
      throw new Error('Order not found');
    }

    if (orderDoc.data().userId !== userId) {
      throw new Error('Unauthorized to delete this order');
    }

    await firestore().collection('orders').doc(orderId).delete();

    // Invalidate caches
    cache.invalidate('orders');
    cache.invalidate('userOrders');

    return true;
  } catch (error) {
    console.error('Error deleting order:', error);
    throw error;
  }
}

export async function updateOrder(orderId, userId, updateData, deviceType = 'mobile') {
  if (!orderId || !userId) throw new Error('Order ID and User ID are required');

  try {
    const collectionName = deviceType === 'tablet' ? 'tabletorders' : 'orders';
    const orderDoc = await firestore().collection(collectionName).doc(orderId).get();

    if (!orderDoc.exists) {
      throw new Error('Order not found');
    }

    if (orderDoc.data().userId !== userId) {
      throw new Error('Unauthorized to update this order');
    }

    const orderData = orderDoc.data();
    const oldPrice = orderData.pricing?.finalPrice || 0;
    const oldStatus = orderData.status || 'pending';

    await firestore().collection(collectionName).doc(orderId).update({
      ...updateData,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });

    // Invalidate caches
    cache.invalidate('orders');
    cache.invalidate('userOrders');

    // Send detailed notification based on what was updated
    try {
      const newPrice = updateData.pricing?.finalPrice || updateData.finalPrice;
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

      await sendOrderUpdateNotification({
        userId,
        orderId,
        orderNumber: orderData.orderId,
        modelName: orderData.modelName,
        updateType,
        updateDetails,
        orderCategory: deviceType,
        role: 'user'
      });

    } catch (notifyErr) {
      console.warn('Failed to send detailed user notification:', notifyErr);
    }

    return true;
  } catch (error) {
    console.error('Error updating order:', error);
    throw error;
  }
}

// Admin update for orders (no userId required, allows status/price update)
export async function adminUpdateOrder(orderId, updateData, deviceType = 'mobile') {
  if (!orderId) throw new Error('Order ID is required');
  try {
    const collectionName = deviceType === 'tablet' ? 'tabletorders' :
      deviceType === 'laptop' ? 'laptoporders' : 'orders';

    const orderDoc = await firestore().collection(collectionName).doc(orderId).get();
    if (!orderDoc.exists) {
      throw new Error('Order not found');
    }

    const orderData = orderDoc.data();
    const oldPrice = orderData.pricing?.finalPrice || 0;
    const oldStatus = orderData.status || 'pending';

    await firestore().collection(collectionName).doc(orderId).update({
      ...updateData,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });

    // Invalidate caches
    cache.invalidate('orders');
    cache.invalidate('userOrders');

    // Send detailed notification based on what was updated
    try {
      const newPrice = updateData.pricing?.finalPrice || updateData.finalPrice;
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
          modelName: orderData.modelName,
          updateType,
          updateDetails,
          orderCategory: 'mobile',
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
      console.error('Order not found:', error);
      throw new Error('Order not found');
    }
    console.error('Error updating order (admin):', error);
    throw error;
  }
}

export function subscribeToUserOrders(userId, onUpdate, onError, deviceType = 'mobile') {
  if (!userId) {
    onError(new Error('User ID is required'));
    return () => { };
  }

  const collectionName = deviceType === 'tablet' ? 'tabletorders' : 'orders';

  return firestore()
    .collection(collectionName)
    .where('userId', '==', userId)
    // Remove the orderBy to avoid index requirement
    .onSnapshot(
      snapshot => {
        const orders = snapshot.docs
          .map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
          // Sort in memory instead
          .sort((a, b) => {
            const dateA = a.createdAt?.toDate?.() || new Date(0);
            const dateB = b.createdAt?.toDate?.() || new Date(0);
            return dateB - dateA;
          });

        // Update cache with real-time data
        cache.set(userId, orders, 'userOrders');
        onUpdate(orders);
      },
      error => {
        console.error('Orders subscription error:', error);
        onError(error);
      }
    );
}

export const ORDER_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  OUT_FOR_DELIVERY: 'out for delivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REJECTED_BY_USER: 'rejected_by_user'
};

export function getOrderStatuses() {
  return Object.values(ORDER_STATUSES);
}

export function getOrderStatusInfo(status) {
  const defaultStatus = {
    label: 'Processing',
    color: '#9C27B0',
    icon: 'progress-clock',
    description: 'Your order is being processed'
  };

  const statusMap = {
    [ORDER_STATUSES.PENDING]: {
      label: 'Pending',
      color: '#FFA000',
      icon: 'clock-outline',
      description: 'Awaiting confirmation'
    },
    [ORDER_STATUSES.CONFIRMED]: {
      label: 'Confirmed',
      color: '#9C27B0',
      icon: 'check-circle-outline',
      description: 'Order has been confirmed'
    },
    [ORDER_STATUSES.PROCESSING]: {
      label: 'Processing',
      color: '#FF9800',
      icon: 'progress-clock',
      description: 'Preparing your order'
    },
    [ORDER_STATUSES.SHIPPED]: {
      label: 'Shipped',
      color: '#2196F3',
      icon: 'truck-outline',
      description: 'Order is on the way'
    },
    [ORDER_STATUSES.OUT_FOR_DELIVERY]: {
      label: 'Out for Delivery',
      color: '#00BCD4',
      icon: 'truck-delivery-outline',
      description: 'Will be delivered today'
    },
    [ORDER_STATUSES.DELIVERED]: {
      label: 'Delivered',
      color: '#4CAF50',
      icon: 'check-circle',
      description: 'Order has been delivered'
    },
    [ORDER_STATUSES.CANCELLED]: {
      label: 'Cancelled',
      color: '#F44336',
      icon: 'close-circle',
      description: 'Order has been cancelled'
    },
    [ORDER_STATUSES.REJECTED_BY_USER]: {
      label: 'Rejected by User',
      color: '#F44336',
      icon: 'close-circle',
      description: 'Order was rejected by the user after final price.'
    }
  };

  return statusMap[status?.toLowerCase()] || defaultStatus;
}

export async function adminDeleteOrder(orderId, deviceType = 'mobile') {
  try {
    const collectionName = deviceType === 'tablet' ? 'tabletorders' :
      deviceType === 'laptop' ? 'laptoporders' : 'orders';

    const orderDoc = await firestore().collection(collectionName).doc(orderId).get();
    if (!orderDoc.exists) throw new Error('Order not found');
    const order = orderDoc.data();

    // Delete device images from storage if present (legacy and new)
    // 1. From deviceCondition.selections.deviceImages (if storagePath exists)
    const deviceImagesFromSelections = order?.deviceCondition?.selections?.deviceImages || [];
    for (const img of deviceImagesFromSelections) {
      if (img?.storagePath) {
        try {
          await storage().ref(img.storagePath).delete();
        } catch (err) {
          // Ignore if not found
        }
      }
    }
    // 2. From order.deviceImages (if URLs)
    if (order.deviceImages && Array.isArray(order.deviceImages)) {
      for (const url of order.deviceImages) {
        if (url) {
          try {
            await storage().refFromURL(url).delete();
          } catch (err) {
            // Ignore if not found or not a valid storage URL
          }
        }
      }
    }
    // Delete the order document
    await firestore().collection(collectionName).doc(orderId).delete();
    // Invalidate caches
    cache.invalidate('orders');
    cache.invalidate('userOrders');
    return true;
  } catch (error) {
    console.error('Error deleting order and assets:', error);
    throw error;
  }
}

function generateInvoiceHTML(order, deviceType = 'mobile') {
  const date = order.createdAt?.toDate?.() || new Date();
  const prices = calculateOrderPrices(order);
  const deviceLabel = 'Mobile';

  // No logo image, use styled text instead
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { 
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
          margin: 0;
          padding: 40px;
          color: #333;
        }
        .invoice-container {
          max-width: 800px;
          margin: 0 auto;
          border: 1px solid #e0e0e0;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
        }
        .header {
          background: #232F3E;
          color: white;
          padding: 20px;
          text-align: center;
        }
        .logo-text {
          font-size: 40px;
          font-weight: bold;
          background: linear-gradient(90deg, #FFD700, #232F3E 80%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-fill-color: transparent;
          margin-bottom: 10px;
          letter-spacing: 2px;
        }
        .invoice-title {
          font-size: 28px;
          margin: 10px 0;
          color: white;
        }
        .invoice-meta {
          color: #eee;
          font-size: 14px;
          margin-top: 10px;
        }
        .content {
          padding: 30px;
        }
        .section {
          margin-bottom: 30px;
          border: 1px solid #eee;
          border-radius: 8px;
          padding: 20px;
        }
        .section-title {
          color: #232F3E;
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 2px solid #eee;
        }
        .product-details {
          display: flex;
          align-items: center;
          margin: 15px 0;
        }
        .product-image {
          width: 80px;
          height: 80px;
          object-fit: contain;
          border: 1px solid #eee;
          border-radius: 4px;
          padding: 5px;
        }
        .product-info {
          margin-left: 20px;
        }
        .product-name {
          font-size: 16px;
          font-weight: 600;
          color: #232F3E;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th, td {
          padding: 12px;
          text-align: left;
          border-bottom: 1px solid #eee;
        }
        .amount-table {
          width: 100%;
          margin-top: 20px;
        }
        .amount-table td {
          padding: 8px 12px;
        }
        .total-row {
          font-weight: 600;
          font-size: 16px;
          background: #f8f9fa;
          border-top: 2px solid #eee;
        }
        .price-value {
          text-align: right;
        }
        .status-badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          color: white;
          background: ${getStatusColor(order.status)};
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #eee;
          text-align: center;
          color: #666;
          font-size: 12px;
        }
        .qr-code {
          text-align: center;
          margin-top: 20px;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px dashed #eee;
        }
      </style>
    </head>
    <body>
      <div class="invoice-container">
        <div class="header">
          <div class="logo-text">Suya ${deviceLabel}s</div>
          <h1 class="invoice-title">Tax Invoice</h1>
          <div class="invoice-meta">
            <div>Order #${order.orderId}</div>
            <div>Date: ${date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })}</div>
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
              <span>Payment Method</span>
              <span>${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Product Details</div>
            <div class="product-details">
              <img src="${order.image}" class="product-image" />
              <div class="product-info">
                <div class="product-name">${order.modelName}</div>
                <div>Variant: ${order.variant?.storage || 'Standard'}</div>
                <div>Quantity: 1</div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Price Details</div>
            <table class="amount-table">
              <tr>
                <td>Item Price</td>
                <td class="price-value">₹${prices.basePrice.toLocaleString()}</td>
              </tr>
              <tr>
                <td>Delivery</td>
                <td class="price-value">FREE</td>
              </tr>
              <tr>
                <td>Tax (GST)</td>
                <td class="price-value">₹${0}</td>
              </tr>
              <tr>
                <td>Discount</td>
                <td class="price-value">-₹${0}</td>
              </tr>
              <tr class="total-row">
                <td>Total Amount</td>
                <td class="price-value">₹${prices.total.toLocaleString()}</td>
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

function calculateOrderPrices(order) {
  const priceSource = order.priceBreakdown || order.pricing || {};
  const basePrice = Number(priceSource.basePrice) || 0;
  const defectDeductions = Number(priceSource.defectDeductions) || 0;
  const bonuses = Number(priceSource.bonuses) || 0;
  const finalPrice = Number(priceSource.finalPrice) || 0;

  // Use finalPrice if available, otherwise calculate
  const total = finalPrice || (basePrice - defectDeductions + bonuses);

  return {
    basePrice,
    defectDeductions,
    bonuses,
    finalPrice,
    total
  };
}

function getStatusColor(status) {
  const colors = {
    delivered: '#4CAF50',
    shipped: '#2196F3',
    processing: '#FF9800',
    cancelled: '#F44336',
    pending: '#757575'
  };
  return colors[status?.toLowerCase()] || '#757575';
}
