import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import auth from '@react-native-firebase/auth';
import { db } from '../config/config';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, where, orderBy, getDoc, serverTimestamp } from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { filterModelsByBrand } from '../src/utils/modelFilters';
import { Platform } from 'react-native';

// Map type to correct referenceData doc name
const CLOUD_FUNCTION_BASE_URL = 'https://us-central1-mobifix-4a6b9.cloudfunctions.net';
export const specDocMap = {
  ram: 'ramSizes',
  internalStorage: 'internalStorage',
  screenSize: 'screenSizes',
  batteryCapacity: 'batteryCapacities',
  camera: 'cameraQualities',
  condition: 'conditions',
  modelName: 'modelNames',
  launchDate: 'launchDates',
  colorOption: 'colorOptions',
  inTheBox: 'inTheBox',
  formFactor: 'formFactor',
  PaymentMethods: 'PaymentMethods',
  ramType: 'ramType',
  expandableUpTo: 'expandableUpTo',
  memoryCardSlotType: 'memoryCardSlotType',
  storageType: 'storageType',
  processorBrand: 'processorBrand',
  processorTypes: 'processorTypes',
  coreType: 'coreTypes',
  clockSpeed: 'clockSpeeds',
  gpu: 'gpus',
  mainLens: 'mainLenses',
  ultraWideLens: 'ultraWideLenses',
  additionalLens: 'additionalLenses',
  feature: 'features',
  videoRecording: 'videoRecordings',
  batteryType: 'batteryTypes',
  chargingSpeed: 'chargingSpeeds',
  resolution: 'resolutions',
  aspectRatio: 'aspectRatios',
  displayType: 'displayType',
  refreshRate: 'refreshRate',
  notchType: 'notchType',
  touchSamplingRate: 'touchSamplingRates',
  screenGlassType: 'screenGlassTypes',
  simType: 'simTypes',
  networkSupport: 'networkSupport',
  wifiVersion: 'wifiVersions',
  bluetoothVersion: 'bluetoothVersions',
  biometric: 'biometrics',
  otherUnlockMethod: 'otherUnlockMethods',
  dimension: 'dimensions',
  weight: 'weight',
  material: 'material',
  buildType: 'buildType',
  ipRating: 'ipRating',
  android: 'android',
  ios: 'ios',
  lenses: 'lenses',
  fastCharging: 'fastCharging',
  wirelessCharging: 'wirelessCharging',
  chargerIncluded: 'chargerIncluded',
  simSlots: 'simSlots',
  hotspotSupport: 'hotspotSupport',
  gps: 'gpus',
  nfc: 'nfc',
  infrared: 'infrared',
  faceUnlock: 'faceUnlock',
  customUIByBrand: 'customUIByBrand',
  discountPercentage: 'discountPercentage',
  availableCount: 'availableCount'
};

// Add cache helper functions
const CACHE_EXPIRY = 5 * 60 * 1000; // 5 minutes
const CACHE_KEYS = {
  BRANDS: 'cached_brands',
  SPECS: 'cached_specs',
  MODELS: 'cached_models',
  FAVORITES: 'cached_favorites',
};

async function getCache(key) {
  try {
    const cached = await AsyncStorage.getItem(key);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_EXPIRY) {
        return data;
      }
    }
    return null;
  } catch (error) {
    console.warn('Cache read error:', error);
    return null;
  }
}

async function setCache(key, data) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify({
      data,
      timestamp: Date.now()
    }));
  } catch (error) {
    console.warn('Cache write error:', error);
  }
}

/**
 * Creates a new product in the database
 * @param {object} productData - Product information
 * @returns {string} Product ID
 */
export async function createProduct(productData) {
  try {
    const productRef = await firestore().collection('products').add({
      ...productData,
      createdAt: firestore.FieldValue.serverTimestamp(),
      updatedAt: firestore.FieldValue.serverTimestamp()
    });

    // Invalidate relevant caches
    await invalidateCache(CACHE_KEYS.MODELS);
    return productRef.id;
  } catch (error) {
    console.error("Error creating product:", error);
    throw error;
  }
}

/**
 * Adds a new specification value to the correct referenceData doc
 */
export async function addSpecification(type, value) {
  try {
    const docName = specDocMap[type];
    if (!docName) throw new Error('Invalid spec type');
    const specRef = firestore().collection('referenceData').doc(docName);
    await specRef.set({
      values: firestore.FieldValue.arrayUnion(value)
    }, { merge: true });
    return true;
  } catch (error) {
    console.error(`Error adding ${type} specification:`, error);
    throw error;
  }
}

/**
 * Updates a specification value in the correct referenceData doc
 */
export async function updateSpecification(type, oldValue, newValue) {
  try {
    const docName = specDocMap[type];
    if (!docName) throw new Error('Invalid spec type');
    const specRef = firestore().collection('referenceData').doc(docName);
    const doc = await specRef.get();
    if (doc.exists) {
      const values = doc.data().values || [];
      const updatedValues = values.map(v => v === oldValue ? newValue : v);
      await specRef.update({ values: updatedValues });
    }
    return true;
  } catch (error) {
    console.error(`Error updating ${type} specification:`, error);
    throw error;
  }
}

/**
 * Deletes a specification value from the correct referenceData doc
 */
export async function deleteSpecification(type, value) {
  try {
    const docName = specDocMap[type];
    if (!docName) throw new Error('Invalid spec type');
    const specRef = firestore().collection('referenceData').doc(docName);
    await specRef.update({
      values: firestore.FieldValue.arrayRemove(value)
    });
    return true;
  } catch (error) {
    console.error(`Error deleting ${type} specification:`, error);
    throw error;
  }
}

/**
 * Sets up real-time updates for specifications
 */
export function subscribeToSpecifications(onUpdate, onError) {
  return firestore()
    .collection('referenceData')
    .onSnapshot(
      (snapshot) => {
        const specs = {};
        snapshot.forEach(doc => {
          specs[doc.id] = doc.data().values || [];
        });
        onUpdate(specs);
      },
      (error) => {
        console.error("Real-time specifications fetch error:", error);
        onError(error);
      }
    );
}

/**
 * Fetches all specifications
 * @returns {object} Specifications by type
 */
export async function getAllSpecifications() {
  try {
    // Try cache first
    const cached = await getCache(CACHE_KEYS.SPECS);
    if (cached) return cached;

    const snapshot = await firestore().collection('referenceData').get();
    const specs = {};
    snapshot.forEach(doc => {
      specs[doc.id] = doc.data().values || [];
    });

    // Cache the result
    await setCache(CACHE_KEYS.SPECS, specs);
    return specs;
  } catch (error) {
    console.error("Error fetching specifications:", error);
    throw error;
  }
}

/**
 * Fetches all FAQ categories and their questions
 * @returns {object} Specifications by type
 */
export async function getFAQs() {
  try {
    // FIX: Fetch from referenceData, not brands
    const snapshot = await firestore().collection('faqs').get();
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) || [];
  } catch (error) {
    console.error("Error fetching faqs:", error);
    throw error;
  }
}

/**
 * Fetches all Contact us categories and their questions
 * @returns {object} Specifications by type
 */
export async function getContactUs() {
  try {
    // FIX: Fetch from referenceData, not brands
    const snapshot = await firestore().collection('contact_details').get();
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) || [];
  } catch (error) {
    console.error("Error fetching contact_details:", error);
    throw error;
  }
}

/**
 * Fetches all brands from the database
 * @returns {Array} List of brands
 */
export async function getBrands() {
  try {
    // Try cache first
    const cached = await getCache(CACHE_KEYS.BRANDS);
    if (cached) {
      // Filter cached data for active brands
      return cached.filter(brand => brand.is_active === true);
    }

    // If no cache, fetch from Firestore with active filter
    const snapshot = await firestore()
      .collection('brands')
      .where('is_active', '==', true)  // Only get active brands
      .get();
      
    const brands = snapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      .filter(brand => brand.is_active === true);

    // Cache the filtered result
    await setCache(CACHE_KEYS.BRANDS, brands);
    return brands;
  } catch (error) {
    console.error("Error fetching brands:", error);
    return []; // Return empty array on error
  }
}

/**
 * Fetches all reference data (specifications)
 * @returns {object} Object containing all reference data
 */
export async function getReferenceData() {
  try {
    const snapshot = await firestore().collection('referenceData').get();
    const referenceData = {};

    // Default values for fields
    const defaultValues = {
      wifi: ['Wi-Fi 6', 'Wi-Fi 5', 'Wi-Fi 4'],
      bluetooth: ['5.0', '4.2', '4.0'],
      nfc: ['Yes', 'No'],
      wirelessCharging: ['Yes', 'No'],
      fingerprint: ['In-Display', 'Side-mounted', 'Rear', 'No'],
      faceUnlock: ['Yes', 'No'],
      mainCamera: ['48MP', '64MP', '108MP'],
      ultraWideCamera: ['8MP', '12MP', '16MP'],
      frontCamera: ['16MP', '32MP', '44MP'],
      storage: ['64GB', '128GB', '256GB', '512GB'],
      processor: ['Snapdragon 888', 'MediaTek Dimensity', 'A15 Bionic'],
      ram: ['4GB', '6GB', '8GB', '12GB']
    };

    // Merge Firebase data with defaults
    snapshot.forEach(doc => {
      referenceData[doc.id] = doc.data().values || defaultValues[doc.id] || [];
    });

    // Ensure all default fields exist
    Object.entries(defaultValues).forEach(([key, value]) => {
      if (!referenceData[key]) {
        referenceData[key] = value;
      }
    });

    return referenceData;
  } catch (error) {
    console.error("Error fetching reference data:", error);
    throw error;
  }
}

/**
 * Updates an existing product
 * @param {string} productId - Product ID
 * @param {object} productData - Updated product data
 * @returns {boolean} Success status
 */
export async function updateProduct(productId, productData) {
  try {
    await firestore().collection('products').doc(productId).update({
      ...productData,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error("Error updating product:", error);
    throw error;
  }
}

/**
 * Deletes a product
 * @param {string} productId - Product ID
 * @returns {boolean} Success status
 */
export async function deleteProduct(productId) {
  try {
    await firestore().collection('products').doc(productId).delete();
    return true;
  } catch (error) {
    console.error("Error deleting product:", error);
    throw error;
  }
}

/**
 * Uploads a product image
 * @param {string} uri - Local image URI
 * @param {string} productId - Product ID
 * @returns {string} Download URL
 */
export async function uploadProductImage(uri, productId) {
  try {
    // First authenticate
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('User must be logged in to upload images');
    }

    // Create reference with timestamp to avoid duplicates
    const reference = storage()
      .ref(`products/${productId}/${Date.now()}.jpg`);

    // Ensure URI is a clean native path for putFile
    const cleanUri = Platform.OS === 'ios' ? uri.replace('file://', '') : uri;

    // Upload file
    await reference.putFile(cleanUri);

    // Get download URL
    const url = await reference.getDownloadURL();
    return url;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
}

/**
 * Uploads a brand image and updates the brand document with the image URL
 * @param {string|number} brandId - Brand document ID (convert to string)
 * @param {string} uri - Local image URI
 * @returns {string} Download URL
 */
export async function updateBrandImage(brandId, uri) {
  try {
    const docId = String(brandId);
    const ref = storage().ref(`brands/${docId}/${Date.now()}.jpg`);
    
    // Ensure URI is a clean native path for putFile
    const cleanUri = Platform.OS === 'ios' ? uri.replace('file://', '') : uri;

    await ref.putFile(cleanUri);
    const url = await ref.getDownloadURL();
    await firestore().collection('brands').doc(docId).update({ image: url });
    return url;
  } catch (error) {
    console.error("Error uploading brand image:", error);
    throw error;
  }
}

/**
 * Updates a brand's name or other fields
 * @param {string|number} brandId
 * @param {object} data
 */
export async function updateBrand(brandId, data) {
  try {
    const docId = String(brandId);
    await firestore().collection('brands').doc(docId).update(data);
    return true;
  } catch (error) {
    console.error("Error updating brand:", error);
    throw error;
  }
}

/**
 * Deletes a brand
 * @param {string|number} brandId
 */
export async function deleteBrand(brandId) {
  try {
    const docId = String(brandId);
    await firestore().collection('brands').doc(docId).delete();
    return true;
  } catch (error) {
    console.error("Error deleting brand:", error);
    throw error;
  }
}

/**
 * Sets up real-time updates for products
 * @param {Function} onUpdate - Callback for updates
 * @param {Function} onError - Callback for errors
 * @returns {Function} Unsubscribe function
 */
export function subscribeToProducts(onUpdate, onError) {
  return firestore()
    .collection('products')
    .orderBy('createdAt', 'desc')
    .onSnapshot(
      (snapshot) => {
        const products = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        onUpdate(products);
      },
      (error) => {
        console.error("Real-time products fetch error:", error);
        onError(error);
      }
    );
}

/**
 * Adds a new brand to the database
 * @param {object} brandData - Brand information (name required)
 * @returns {string} Brand ID
 */
export async function addBrand(brandData) {
  try {
    const brandRef = await firestore().collection('brands').add({
      ...brandData,
      createdAt: firestore.FieldValue.serverTimestamp(),
      updatedAt: firestore.FieldValue.serverTimestamp()
    });
    return brandRef.id;
  } catch (error) {
    console.error("Error creating brand:", error);
    throw error;
  }
}

/**
 * Creates a new mobile model in the database
 * @param {object} modelData - Mobile model information
 * @returns {string} Model ID
 */
export async function createMobileModel(modelData) {
  try {
    // Calculate discount percentages for each condition
    const conditions = Object.keys(modelData.conditions).reduce((acc, condition) => {
      const { original_price, discount_price } = modelData.conditions[condition];
      return {
        ...acc,
        [condition]: {
          ...modelData.conditions[condition],
          discountPercentage: calculateDiscountPercentage(original_price, discount_price)
        }
      };
    }, {});

    const modelRef = await firestore().collection('mobileModels').add({
      ...modelData,
      conditions,
      createdAt: firestore.FieldValue.serverTimestamp(),
      updatedAt: firestore.FieldValue.serverTimestamp()
    });
    return modelRef.id;
  } catch (error) {
    console.error("Error creating mobile model:", error);
    throw error;
  }
}

// Add helper function for calculating discount
const calculateDiscountPercentage = (original, discount) => {
  if (!original || !discount) return 0;
  return Math.round(((original - discount) / original) * 100);
};

/**
 * Updates an existing mobile model
 * @param {string} modelId - Model ID
 * @param {object} modelData - Updated model data
 * @returns {boolean} Success status
 */
export async function updateMobileModel(modelId, modelData) {
  try {
    await firestore().collection('mobileModels').doc(modelId).update({
      ...modelData,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error("Error updating mobile model:", error);
    throw error;
  }
}

/**
 * Deletes a mobile model
 * @param {string} modelId - Model ID
 * @returns {boolean} Success status
 */
export async function deleteMobileModel(modelId) {
  try {
    await firestore().collection('mobileModels').doc(modelId).delete();
    return true;
  } catch (error) {
    console.error("Error deleting mobile model:", error);
    throw error;
  }
}

/**
 * Sets up real-time updates for mobile models
 */
export function subscribeToMobileModels(onUpdate, onError) {
  return firestore()
    .collection('mobileModels')
    .orderBy('createdAt', 'desc')
    .onSnapshot(
      (snapshot) => {
        // FIX: Always return an array, even if empty
        const models = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) || [];
        onUpdate(models);
      },
      (error) => {
        console.error("Real-time mobile models fetch error:", error);
        if (onError) onError(error);
      }
    );
}

/**
 * Get mobile models by brand
 * @param {string} brandId - Brand ID to filter by
 * @returns {Promise<Array>} List of mobile models
 */
export async function getMobileModelsByBrand(brandId) {
  if (!brandId) {
    throw new Error('Brand ID is required');
  }

  try {
    // Try cache first
    const cacheKey = `${CACHE_KEYS.MODELS}_${brandId}`;
    const cached = await getCache(cacheKey);
    if (cached) return cached;

    const snapshot = await firestore()
      .collection('mobileModels')
      .where('brandId', '==', brandId)
      .get();

    const models = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    // Sort in memory
    return models.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
  } catch (error) {
    console.error("Error fetching models by brand:", error);
    throw error;
  }
}

/**
 * Get tablet models by brand
 * @param {string} brandId - Brand ID to filter by
 * @returns {Promise<Array>} List of tablet models
 */
export async function getTabletModelsByBrand(brandId) {
  try {
    const snapshot = await firestore()
      .collection('tabletmodelslist') // Changed from 'tabletmodels' to 'tabletmodelslist'
      .where('brandId', '==', brandId)
      .get();

    const models = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      models.push({
        id: doc.id,
        ...data,
        basePrice: Number(data.basePrice)
      });
    });
    return models;
  } catch (error) {
    console.error('Error fetching tablet models:', error);
    throw error;
  }
}

/**
 * Get tablet models by brand with search and filters
 */
export async function getTabletModelsList(brandId, options = {}) {
  try {
    const { searchQuery = '' } = options;

    const snapshot = await firestore()
      .collection('tabletmodelslist')
      .where('brandId', '==', brandId)
      .orderBy('basePrice', 'desc')
      .get();

    let models = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      basePrice: Number(doc.data().basePrice)
    }));

    // Apply search filter if provided
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase().trim();
      models = models.filter(model => 
        model.name?.toLowerCase().includes(searchLower)
      );
    }

    return {
      models,
      hasMore: false,
      lastDoc: null
    };
  } catch (error) {
    console.error('Error fetching tablet models:', error);
    throw error;
  }
}

/**
 * Subscribe to mobile models by brand
 */
export function subscribeToMobileModelsByBrand(brandId, onUpdate, onError) {
  if (!brandId) {
    onError(new Error('Brand ID is required'));
    return;
  }

  // First try without ordering
  return firestore()
    .collection('mobileModels')
    .where('brandId', '==', brandId)
    .onSnapshot(
      (snapshot) => {
        try {
          const models = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          // Sort in memory if index not available
          models.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
          onUpdate(models);
        } catch (error) {
          onError(error);
        }
      },
      error => {
        // If index error, try without ordering
        if (error.code === 'firestore/failed-precondition') {
          console.warn('Index not found, fetching without order');
          subscribeWithoutOrder(brandId, onUpdate, onError);
        } else {
          onError(error);
        }
      }
    );
}

function subscribeWithoutOrder(brandId, onUpdate, onError) {
  return firestore()
    .collection('mobileModels')
    .where('brandId', '==', brandId)
    .onSnapshot(
      (snapshot) => {
        const models = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        onUpdate(models);
      },
      onError
    );
}

/**
 * Get mobile model count by brand
 * @param {string} brandId - Brand ID to count models for
 * @returns {Promise<number>} Count of models
 */
export async function getMobileModelCountByBrand(brandId) {
  if (!brandId) return 0;

  try {
    // Remove ordering for count query
    const snapshot = await firestore()
      .collection('mobileModels')
      .where('brandId', '==', brandId)
      .get();

    return snapshot.size;
  } catch (error) {
    console.error("Error getting model count:", error);
    return 0;
  }
}

/**
 * Get mobile models with brand details
 * @returns {Promise<Array>} List of brands with model counts
 */
export async function getBrandsWithModelCounts() {
  try {
    // Get all brands
    const brandsSnapshot = await firestore().collection('brands').get();
    const brands = [];

    // Get model counts for each brand
    for (const brandDoc of brandsSnapshot.docs) {
      const modelCount = await getMobileModelCountByBrand(brandDoc.id);
      brands.push({
        id: brandDoc.id,
        ...brandDoc.data(),
        modelCount
      });
    }

    return brands;
  } catch (error) {
    console.error("Error fetching brands with counts:", error);
    throw error;
  }
}

export async function uploadImageAndGetUrl(uri, folder, id, onProgress) {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) throw new Error('You must be logged in to upload images.');

    const timestamp = Date.now();
    const fileExtension = uri.split('.').pop() || 'jpg';
    const filename = `${id}_${timestamp}.${fileExtension}`;
    const storageRef = storage().ref(`${folder}/${id}/${filename}`);

    // Ensure URI is a clean native path for putFile
    const cleanUri = Platform.OS === 'ios' ? uri.replace('file://', '') : uri;

    // Create upload task using putFile for better performance and memory management
    const uploadTask = storageRef.putFile(cleanUri);

    // Set up progress monitoring
    uploadTask.on('state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) onProgress(progress);
      },
      (error) => {
        console.error("Upload error:", error);
        throw error;
      }
    );

    // Wait for upload to complete
    await uploadTask;

    // Get download URL
    const downloadUrl = await storageRef.getDownloadURL();
    return downloadUrl;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw new Error('Failed to upload image: ' + error.message);
  }
}

/**
 * Fetches a mobile model by ID
 * @param {string} mobileId - The ID of the mobile to fetch
 * @returns {Promise<object>} The mobile model data with ID
 */
export async function getMobileById(mobileId) {
  try {
    const mobileDoc = await getDoc(doc(db, "mobileModels", mobileId));

    if (!mobileDoc.exists()) {
      throw new Error(`Mobile with ID ${mobileId} not found`);
    }

    return {
      id: mobileDoc.id,
      ...mobileDoc.data()
    };
  } catch (error) {
    console.error(`Error fetching mobile with ID ${mobileId}:`, error);
    throw error;
  }
}

export const toggleFavorite = async (userId, mobileId) => {
  try {
    const favoriteRef = collection(db, "favorites");
    const q = query(
      favoriteRef,
      where("userId", "==", userId),
      where("mobileId", "==", mobileId)
    );

    const snapshot = await getDocs(q);

    // If favorite exists, remove it
    if (!snapshot.empty) {
      const favoriteDoc = snapshot.docs[0];
      await deleteDoc(doc(db, "favorites", favoriteDoc.id));
      return { isFavorite: false };
    }
    // Otherwise, add it
    else {
      await addDoc(collection(db, "favorites"), {
        userId,
        mobileId,
        createdAt: serverTimestamp()
      });
      return { isFavorite: true };
    }
  } catch (error) {
    console.error("Error toggling favorite status: ", error);
    throw error;
  }
};

/**
 * Creates a new order in the database after successful payment
 * @param {string} userId - User ID
 * @param {object} orderData - Order information
 * @param {object} paymentData - Payment information from Razorpay
 * @returns {string} Order ID
 */
export async function createOrder(userId, orderData, paymentData) {
  try {
    if (!userId) {
      throw new Error('User must be logged in to create an order');
    }

    // Verify the user exists
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      throw new Error('User not found');
    }

    // Create order document
    const orderRef = await addDoc(collection(db, "orders"), {
      userId,
      items: orderData.items,
      shippingAddress: orderData.shippingAddress,
      totalAmount: orderData.totalAmount,
      discountAmount: orderData.discountAmount || 0,
      finalAmount: orderData.finalAmount,
      paymentId: paymentData.razorpay_payment_id,
      paymentSignature: paymentData.razorpay_signature,
      orderId: paymentData.razorpay_order_id,
      status: 'placed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    // Update product inventory (reduce available count)
    for (const item of orderData.items) {
      const productRef = doc(db, "mobileModels", item.productId);
      const productDoc = await getDoc(productRef);

      if (productDoc.exists()) {
        const currentCount = productDoc.data().availabel_count || 0;
        const newCount = Math.max(0, currentCount - item.quantity);

        await updateDoc(productRef, {
          availabel_count: newCount,
          updatedAt: serverTimestamp()
        });
      }
    }

    return orderRef.id;
  } catch (error) {
    console.error("Error creating order:", error);
    throw error;
  }
}

/**
 * Verify Razorpay payment with your backend
 * Note: This should ideally be done on your secure backend
 * @param {object} paymentData - Payment information from Razorpay
 * @returns {boolean} Verification result
 */
export async function verifyPayment(paymentData) {
  try {
    // In a real app, you would send this data to your backend API
    // Your backend would verify the signature with Razorpay
    // For this example, we'll simulate a successful verification

    // The actual verification would look something like:
    // const response = await fetch('your-backend-api/verify-payment', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(paymentData)
    // });
    // const result = await response.json();
    // return result.verified;

    return true; // Simulating successful verification
  } catch (error) {
    console.error("Error verifying payment:", error);
    throw error;
  }
}

/**
 * Get orders for a specific user
 * @param {string} userId - User ID
 * @returns {Array} List of orders
 */
export async function getUserOrders(userId) {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    const ordersRef = collection(db, "orders");
    const q = query(
      ordersRef,
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching user orders:", error);
    throw error;
  }
}

/**
 * Get a specific order by ID
 * @param {string} orderId - Order ID
 * @returns {object} Order data
 */
export async function getOrderById(orderId) {
  try {
    const orderRef = doc(db, "orders", orderId);
    const orderDoc = await getDoc(orderRef);

    if (!orderDoc.exists()) {
      throw new Error(`Order with ID ${orderId} not found`);
    }

    return {
      id: orderDoc.id,
      ...orderDoc.data()
    };
  } catch (error) {
    console.error(`Error fetching order with ID ${orderId}:`, error);
    throw error;
  }
}

/**
 * Update order status
 * @param {string} orderId - Order ID
 * @param {string} status - New status ('placed', 'processing', 'shipped', 'delivered', 'cancelled')
 * @returns {boolean} Success status
 */
export async function updateOrderStatus(orderId, status) {
  try {
    const validStatuses = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}`);
    }

    const orderRef = doc(db, "orders", orderId);
    await updateDoc(orderRef, {
      status,
      updatedAt: serverTimestamp()
    });

    return true;
  } catch (error) {
    console.error(`Error updating order status for ${orderId}:`, error);
    throw error;
  }
}

/**
 * Creates a Razorpay order and returns the order ID
 * Note: This would typically be done on your backend for security
 * @param {object} orderData - Order information
 * @returns {string} Razorpay Order ID
 */
export async function createRazorpayOrder(orderData) {
  try {
    // In a real app, this would be a call to your backend
    // Your backend would create the order with Razorpay API
    // For this example, we'll simulate order creation

    // The actual API call would look something like:
    // const response = await fetch('your-backend-api/create-razorpay-order', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(orderData)
    // });
    // const result = await response.json();
    // return result.id;

    // Simulate an order ID
    return `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  } catch (error) {
    console.error("Error creating Razorpay order:", error);
    throw error;
  }
}

/**
 * Calculate order summary including tax, shipping, etc.
 * @param {Array} items - Cart items with product info and quantities
 * @returns {object} Order summary with various totals
 */
export function calculateOrderSummary(items) {
  let subtotal = 0;
  let discount = 0;
  let tax = 0;
  let shipping = 0;

  // Calculate subtotal and discount
  items.forEach(item => {
    const itemPrice = Number(item.price) * item.quantity;
    subtotal += itemPrice;

    // Calculate discount if original price is available
    if (item.originalPrice) {
      const itemOriginalPrice = Number(item.originalPrice) * item.quantity;
      discount += (itemOriginalPrice - itemPrice);
    }
  });

  // Apply tax (e.g., GST 18%)
  tax = subtotal * 0.18;

  // Calculate shipping (free above ₹500, otherwise ₹50)
  shipping = subtotal > 500 ? 0 : 50;

  // Calculate final total
  const total = subtotal + tax + shipping;

  return {
    subtotal,
    discount,
    tax,
    shipping,
    total
  };
}

/**
 * Add item to cart
 * @param {string} userId - User ID
 * @param {string} productId - Product ID
 * @param {number} quantity - Quantity to add
 * @returns {boolean} Success status
 */
export async function addToCart(userId, product, quantity = 1) {
  try {
    if (!userId) throw new Error('User must be logged in');

    const cartRef = firestore()
      .collection('users')
      .doc(userId)
      .collection('cart')
      .doc(product.id);

    const cartDoc = await cartRef.get();

    if (cartDoc.exists) {
      await cartRef.update({
        quantity: firestore.FieldValue.increment(quantity),
        updatedAt: firestore.FieldValue.serverTimestamp()
      });
    } else {
      await cartRef.set({
        productId: product.id,
        quantity,
        price: product.price || 0,
        brandName: product.brandName || '',
        modelName: product.modelName || '',
        imageUrl: product.imageUrl || '',
        stock: product.stock || 0,
        variant: {
          ram: product.ram || '',
          storage: product.storage || '',
          condition: product.condition || '',
          color: product.color || ''
        },
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp()
      });
    }
    return true;
  } catch (error) {
    console.error("Error adding to cart:", error);
    throw error;
  }
}

export async function removeFromCart(userId, cartItemId) {
  try {
    if (!userId) throw new Error('User must be logged in');
    await firestore()
      .collection('users')
      .doc(userId)
      .collection('cart')
      .doc(cartItemId)
      .delete();
    return true;
  } catch (error) {
    console.error("Error removing from cart:", error);
    throw error;
  }
}

export async function updateCartQuantity(userId, cartItemId, quantity) {
  try {
    if (!userId) throw new Error('User must be logged in');
    if (quantity < 1) {
      return removeFromCart(userId, cartItemId);
    }
    await firestore()
      .collection('users')
      .doc(userId)
      .collection('cart')
      .doc(cartItemId)
      .update({
        quantity,
        updatedAt: serverTimestamp()
      });
    return true;
  } catch (error) {
    console.error("Error updating cart quantity:", error);
    throw error;
  }
}

export function subscribeToCart(userId, onUpdate, onError) {
  if (!userId) {
    onError(new Error('User must be logged in'));
    return () => {};
  }

  try {
    // Verify current user matches userId
    const currentUser = auth().currentUser;
    if (!currentUser || currentUser.uid !== userId) {
      onError(new Error('Unauthorized access to cart'));
      return () => {};
    }

    return firestore()
      .collection('users')
      .doc(userId)
      .collection('cart')
      .onSnapshot(
        (snapshot) => {
          try {
            const items = snapshot.docs.map(doc => ({
              cartItemId: doc.id,
              ...doc.data(),
              quantity: doc.data().quantity || 1,
              variant: {
                ram: doc.data().variant?.ram || '',
                storage: doc.data().variant?.storage || '',
                condition: doc.data().variant?.condition || '',
                color: doc.data().variant?.color || ''
              }
            }));
            items.sort((a, b) => {
              const timeA = a.createdAt?.seconds || 0;
              const timeB = b.createdAt?.seconds || 0;
              return timeB - timeA;
            });
            onUpdate(items);
          } catch (error) {
            console.error("Error processing cart data:", error);
            onError(error);
          }
        },
        (error) => {
          if (error.code === 'permission-denied') {
            console.error("Cart access denied. Please check authentication.");
          } else {
            console.error("Cart subscription error:", error);
          }
          onError(error);
        }
      );
  } catch (error) {
    console.error("Error setting up cart subscription:", error);
    onError(error);
    return () => {};
  }
}

/**
 * Get user's cart items
 * @param {string} userId - User ID
 * @returns {Array} Cart items with product details
 */
export async function getUserCart(userId) {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    const cartRef = collection(db, "cart");
    const q = query(
      cartRef,
      where("userId", "==", userId)
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching user cart:", error);
    throw error;
  }
}

/**
 * Process checkout with Razorpay
 * Integrates the full checkout flow
 * @param {string} userId - User ID
 * @param {object} addressData - Shipping address
 * @returns {object} Checkout details for Razorpay
 */
export async function processCheckout(userId, addressData) {
  try {
    // 1. Get cart items
    const cartItems = await getUserCart(userId);
    if (!cartItems || cartItems.length === 0) {
      throw new Error('Cart is empty');
    }

    // 2. Calculate order summary
    const summary = calculateOrderSummary(cartItems);

    // 3. Create Razorpay order
    const razorpayOrderId = await createRazorpayOrder({
      amount: summary.total,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`
    });

    // 4. Prepare checkout data
    const checkoutData = {
      razorpayOrderId,
      items: cartItems,
      summary,
      shippingAddress: addressData
    };

    return checkoutData;
  } catch (error) {
    console.error("Error processing checkout:", error);
    throw error;
  }
}

/**
 * Complete order after successful payment
 * @param {string} userId - User ID
 * @param {object} checkoutData - Checkout data from processCheckout
 * @param {object} paymentData - Payment data from Razorpay
 * @returns {string} Order ID
 */
export async function completeOrder(userId, checkoutData, paymentData) {
  try {
    // 1. Verify payment (should be done on your backend)
    const isVerified = await verifyPayment(paymentData);
    if (!isVerified) {
      throw new Error('Payment verification failed');
    }

    // 2. Create order
    const orderData = {
      items: checkoutData.items,
      shippingAddress: checkoutData.shippingAddress,
      totalAmount: checkoutData.summary.subtotal,
      discountAmount: checkoutData.summary.discount,
      finalAmount: checkoutData.summary.total
    };

    const orderId = await createOrder(userId, orderData, paymentData);

    // 3. Clear cart after successful order
    await clearUserCart(userId);

    return orderId;
  } catch (error) {
    console.error("Error completing order:", error);
    throw error;
  }
}

/**
 * Clear user's cart
 * @param {string} userId - User ID
 * @returns {boolean} Success status
 */
export async function clearUserCart(userId) {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    const cartRef = collection(db, "cart");
    const q = query(cartRef, where("userId", "==", userId));
    const snapshot = await getDocs(q);

    const batch = firestore().batch();
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();
    return true;
  } catch (error) {
    console.error("Error clearing cart:", error);
    throw error;
  }
}

/**
 * Add a product to user's favorites with server timestamp
 */
export async function addToFavorites(userId, productId) {
  try {
    if (!userId) throw new Error('User must be logged in');

    await firestore()
      .collection('favorites')
      .doc(userId)
      .collection('items')
      .doc(productId)
      .set({
        addedAt: firestore.FieldValue.serverTimestamp()
      });

    return true;
  } catch (error) {
    console.error('Error adding to favorites:', error);
    throw error;
  }
}

/**
 * Remove a product from user's favorites
 */
export async function removeFromFavorites(userId, productId) {
  try {
    if (!userId) throw new Error('User must be logged in');

    await firestore()
      .collection('favorites')
      .doc(userId)
      .collection('items')
      .doc(productId)
      .delete();

    return true;
  } catch (error) {
    console.error('Error removing from favorites:', error);
    throw error;
  }
}

/**
 * Check if a product is in user's favorites
 */
export async function checkIsFavorite(userId, productId) {
  try {
    if (!userId) return false;

    const docSnap = await firestore()
      .collection('favorites')
      .doc(userId)
      .collection('items')
      .doc(productId)
      .get();

    return docSnap.exists;
  } catch (error) {
    console.error('Error checking favorite status:', error);
    return false;
  }
}

/**
 * Subscribe to user's favorites in real-time
 */
export function subscribeFavorites(userId, onUpdate, onError) {
  if (!userId) {
    onError(new Error('User must be logged in'));
    return () => { };
  }

  try {
    const favoritesRef = firestore()
      .collection('favorites')
      .doc(userId)
      .collection('items');

    return favoritesRef.onSnapshot(
      (snapshot) => {
        try {
          // Create a map of favorite IDs
          const favoriteIds = {};
          snapshot.docs.forEach(doc => {
            favoriteIds[doc.id] = true;
          });
          onUpdate(favoriteIds);
        } catch (error) {
          console.error('Error processing favorites snapshot:', error);
          onError(error);
        }
      },
      (error) => {
        console.error('Error in favorites subscription:', error);
        onError(error);
      }
    );

  } catch (error) {
    console.error('Error setting up favorites subscription:', error);
    onError(error);
    return () => { };
  }
}

/**
 * Add cache invalidation functions
 */
export async function invalidateCache(key) {
  try {
    if (key) {
      await AsyncStorage.removeItem(key);
    } else {
      // Invalidate all caches
      await Promise.all(Object.values(CACHE_KEYS).map(k => 
        AsyncStorage.removeItem(k)
      ));
    }
  } catch (error) {
    console.warn('Cache invalidation error:', error);
  }
}

/**
 * Search mobile models by brand with real-time database query
 * @param {string} brandId - Brand ID to filter by
 * @param {string} searchQuery - Search query string
 * @param {number} limit - Number of results to return
 * @returns {Promise<Array>} List of matching mobile models
 */
export async function searchMobileModelsByBrand(brandId, searchQuery = '', limit = 50) {
  try {
    if (!brandId) {
      throw new Error('Brand ID is required');
    }

    // Search with comprehensive data for complete results
    let query = firestore()
      .collection('mobilemodelslist')
      .where('brandId', '==', brandId)
      .orderBy('basePrice', 'desc') // Order for consistent results
      .limit(200); // Increased significantly to ensure all models are found

    const snapshot = await query.get();
    
    if (snapshot.empty) {
      console.log('No models found for brand:', brandId);
      return [];
    }

    // Convert to basic model objects first
    const basicModels = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      variants: []
    }));

    // Apply search filtering efficiently (name and brand only)
    let filteredModels = basicModels;
    if (searchQuery && searchQuery.trim()) {
      const query = searchQuery.trim(); // Keep original case for numbers
      const queryLower = query.toLowerCase();
      
      filteredModels = basicModels.filter(model => {
        const modelName = (model.name || model.modelName || '').toLowerCase();
        const brandName = (model.brandName || '').toLowerCase();
        
        // Check for exact number matches (important for model numbers)
        const hasNumberMatch = query.length > 0 && /\d/.test(query) && 
          (modelName.includes(query) || brandName.includes(query));
        
        // Check for text matches
        const hasTextMatch = modelName.includes(queryLower) || brandName.includes(queryLower);
        
        return hasNumberMatch || hasTextMatch;
      });
      

    }

    // Return ALL matching models for search results  
    const finalModels = filteredModels.map(model => ({
      ...model,
      variants: [] // No variants for speed - will be loaded on demand
    }));

    return finalModels;
  } catch (error) {
    console.error("Error searching mobile models:", error);
    throw error;
  }
}

/**
 * Filter mobile models by brand and series with real-time database query
 * @param {string} brandId - Brand ID to filter by
 * @param {string} brandName - Brand name for series filtering
 * @param {string} seriesName - Series name to filter by
 * @param {number} limit - Number of results to return
 * @returns {Promise<Array>} List of matching mobile models
 */
export async function filterMobileModelsByBrandAndSeries(brandId, brandName, seriesName, limit = 50) {
  try {
    if (!brandId) {
      throw new Error('Brand ID is required');
    }

    // Series filtering with comprehensive data coverage  
    const query = firestore()
      .collection('mobilemodelslist')
      .where('brandId', '==', brandId)
      .orderBy('basePrice', 'desc')
      .limit(200); // Increased significantly to ensure all models are found

    const snapshot = await query.get();
    
    if (snapshot.empty) {
      console.log('No models found for brand:', brandId);
      return [];
    }

    // Convert to basic model objects first
    const basicModels = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      variants: [] // We'll add variants later only for filtered results
    }));

    // Apply series filtering efficiently
    if (seriesName) {
      const filtered = filterModelsByBrand(basicModels, brandName, seriesName, '');
      
      if (filtered.length === 0) {
        return [];
      }

      // Return ALL filtered models (don't limit search/filter results)
      return filtered.map(model => ({
        ...model,
        variants: [] // No variants for fast response
      }));
    }

    return basicModels.map(model => ({
      ...model,
      variants: []
    }));
  } catch (error) {
    console.error("Error filtering mobile models by series:", error);
    throw error;
  }
}

/**
 * Get mobile models with pagination, search, and series filtering
 * @param {Object} options - Query options
 * @param {string} options.brandId - Brand ID to filter by
 * @param {string} options.brandName - Brand name for series filtering
 * @param {string} options.searchQuery - Search query string
 * @param {string} options.seriesName - Series name to filter by
 * @param {number} options.limit - Number of results per page
 * @param {Object} options.lastDoc - Last document for pagination
 * @returns {Promise<Object>} Object containing models, hasMore, and lastDoc
 */
export async function getMobileModelsWithFilters({
  brandId,
  brandName,
  searchQuery = '',
  seriesName = null,
  limit = 20,
  lastDoc = null
}) {
  try {
    if (!brandId) {
      throw new Error('Brand ID is required');
    }

        // If we have search query or series filter, get all matching results
    if (searchQuery || seriesName) {
      let results = [];
      
      if (searchQuery && seriesName) {
        // Combined search and series filter
        const searchResults = await searchMobileModelsByBrand(brandId, searchQuery, 500);
        results = filterModelsByBrand(searchResults, brandName, seriesName, '');
      } else if (searchQuery) {
        // Search only
        results = await searchMobileModelsByBrand(brandId, searchQuery, 500);
      } else if (seriesName) {
        // Series filter only
        results = await filterMobileModelsByBrandAndSeries(brandId, brandName, seriesName, 500);
      }

      // For search/filter results, return all at once (no pagination)
      return {
        models: results,
        hasMore: false,
        lastDoc: null
      };
    }

    // Regular pagination for initial load (no search/filter)
    // Optimize for speed - always use small limits
    const actualLimit = Math.min(limit, 15); // Always fast with small limit
    
    let query = firestore()
      .collection('mobilemodelslist')
      .where('brandId', '==', brandId)
      .orderBy('basePrice', 'desc')
      .limit(actualLimit);

    if (lastDoc) {
      query = query.startAfter(lastDoc);
    }

    const snapshot = await query.get();
    
    if (snapshot.empty) {
      return {
        models: [],
        hasMore: false,
        lastDoc: null
      };
    }

    // Always return models without variants for ultra-fast response
    const basicModels = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      variants: [] // No variants - load on demand for specific models
    }));

    return {
      models: basicModels,
      hasMore: snapshot.docs.length === actualLimit,
      lastDoc: snapshot.docs[snapshot.docs.length - 1]
    };
  } catch (error) {
    console.error("Error getting mobile models with filters:", error);
    throw error;
  }
}

/**
 * Load variants for a specific model on demand (real-time)
 * @param {string} modelId - Model ID to load variants for
 * @returns {Promise<Array>} List of variants for the model
 */
export async function loadModelVariants(modelId) {
  try {
    if (!modelId) {
      throw new Error('Model ID is required');
    }

    const variantsSnap = await firestore()
      .collection('mobilemodelslist')
      .doc(modelId)
      .collection('variants')
      .orderBy('price', 'asc')
      .get();

    return variantsSnap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error(`Error loading variants for model ${modelId}:`, error);
    return [];
  }
}


