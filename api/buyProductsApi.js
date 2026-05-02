import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { uploadImageAndGetUrl } from './productApi';
import { DEFAULT_DEFECT_PERCENTAGES } from '../src/helpers/list';

/**
 * Create a new mobile model for a brand
 * @param {object} modelData - { brandId, name, basePrice, imageUri, deviceType }
 * @returns {string} modelId
 */
export async function createBrandMobileModelList(modelData) {
  try {
    const { brandId, name, basePrice, imageUri, deviceType = 'mobile' } = modelData;
    if (!brandId || !name || !basePrice) throw new Error('Missing required fields');

    const collectionName = deviceType === 'tablet' ? 'tabletmodelslist' : 'mobilemodelslist';

    // Add model without image first
    const modelRef = await firestore().collection(collectionName).add({
      brandId,
      name,
      basePrice: Number(basePrice),
      minPrice: modelData.minPrice ? Number(modelData.minPrice) : 0,
      createdAt: firestore.FieldValue.serverTimestamp(),
      updatedAt: firestore.FieldValue.serverTimestamp(),
      imageUrl: null
    });

    // Handle image upload separately
    if (imageUri) {
      try {
        const imageUrl = await uploadMobileModelListImage(imageUri, modelRef.id);
        await modelRef.update({ imageUrl });
      } catch (imageError) {
        console.error('Image upload failed:', imageError);
        // Continue without image if upload fails
      }
    }

    return modelRef.id;
  } catch (error) {
    console.error('Error creating model:', error);
    throw error;
  }
}

/**
 * Edit an existing mobile model
 * @param {string} modelId
 * @param {object} updateData - { name?, basePrice?, imageUri?, deviceType? }
 * @returns {boolean}
 */
export async function editBrandMobileModelList(modelId, updateData) {
  try {
    const { name, basePrice, imageUri, deviceType = 'mobile' } = updateData;
    const collectionName = deviceType === 'tablet' ? 'tabletmodelslist' : 'mobilemodelslist';
    
    const updateObj = {
      updatedAt: firestore.FieldValue.serverTimestamp()
    };
    if (name) updateObj.name = name;
    if (basePrice) updateObj.basePrice = Number(basePrice);
    if (updateData.minPrice !== undefined) updateObj.minPrice = Number(updateData.minPrice);

    if (imageUri) {
      const imageUrl = await uploadMobileModelListImage(imageUri, modelId);
      updateObj.imageUrl = imageUrl;
    }

    await firestore().collection(collectionName).doc(modelId).update(updateObj);
    return true;
  } catch (error) {
    console.error('Error editing model:', error);
    throw error;
  }
}

/**
 * Delete a mobile model by ID
 * @param {string} modelId
 * @param {string} deviceType
 * @returns {boolean}
 */
export async function deleteBrandMobileModelList(modelId, deviceType = 'mobile') {
  try {
    const collectionName = deviceType === 'tablet' ? 'tabletmodelslist' : 'mobilemodelslist';
    await firestore().collection(collectionName).doc(modelId).delete();
    return true;
  } catch (error) {
    console.error('Error deleting model:', error);
    throw error;
  }
}

/**
 * Helper function to handle cached Firestore queries
 * @param {Query} query - Firestore query
 * @param {number} cacheExpiry - Cache expiry time in minutes
 */
async function getQueryResultsWithCache(query, cacheExpiry = 5) {
  try {
    // Try cache first
    const cacheSnapshot = await query.get({ source: 'cache' });
    
    if (!cacheSnapshot.empty) {
      const cacheMetadata = cacheSnapshot.metadata;
      const cacheAge = Date.now() - cacheMetadata.fromCache;
      // If cache is fresh, return cached data
      if (cacheAge < cacheExpiry * 60 * 1000) {
        return cacheSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      }
    }
    
    // Get fresh data from server
    const serverSnapshot = await query.get({ source: 'server' });
    return serverSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    // If offline, try to return cached data regardless of age
    try {
      const offlineSnapshot = await query.get({ source: 'cache' });
      if (!offlineSnapshot.empty) {
        return offlineSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      }
    } catch (offlineError) {
      console.error('Error fetching from cache:', offlineError);
    }
    throw error;
  }
}

/**
 * Get all mobile models for a brand
 * @param {string} brandId
 * @param {string} deviceType
 * @returns {Array}
 */
export async function getBrandMobileModelsList(brandId, deviceType = 'mobile') {
  try {
    const collectionName = deviceType === 'tablet' ? 'tabletmodelslist' : 'mobilemodelslist';
    const query = firestore()
      .collection(collectionName)
      .where('brandId', '==', brandId);
    
    return await getQueryResultsWithCache(query, 10); // 10 minutes cache
  } catch (error) {
    console.error('Error fetching brand models:', error);
    throw error;
  }
}

/**
 * Upload image for a mobile model and return download URL
 * Following the same pattern as updateBrandImage from productApi.js
 */
export async function uploadMobileModelListImage(uri, modelId) {
  try {
    const docId = String(modelId);
    // Check auth status before upload
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('User must be authenticated to upload images');
    }

    const url = await uploadImageAndGetUrl(uri, 'mobilemodelslist', docId);
    if (!url) throw new Error('Failed to get download URL');
    
    await firestore().collection('mobilemodelslist').doc(docId).update({
      imageUrl: url,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });

    return url;
  } catch (error) {
    console.error('Error uploading model image:', error);
    throw new Error('Failed to upload image: ' + error.message);
  }
}

/**
 * Create a new variant for a mobile model
 */
export async function createModelVariant(modelId, variantData) {
  try {
    const { ram, storage, basePrice } = variantData;
    if (!modelId || !ram || !storage || !basePrice) {
      throw new Error('Missing required fields');
    }

    // Get default defect percentages
    const defaultDefects = await getDefaultDefectPercentages();

    const variantRef = await firestore().collection('mobilemodelslist')
      .doc(modelId)
      .collection('variants')
      .add({
        ram,
        storage,
        basePrice: Number(basePrice),
        minPrice: variantData.minPrice ? Number(variantData.minPrice) : 0,
        defectPercentages: defaultDefects, // Initialize with defaults
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp()
      });

    return variantRef.id;
  } catch (error) {
    console.error('Error creating variant:', error);
    throw error;
  }
}

/**
 * Get all variants for a model
 */
export async function getModelVariants(modelId) {
  try {
    const query = firestore()
      .collection('mobilemodelslist')
      .doc(modelId)
      .collection('variants')
      .orderBy('createdAt', 'desc');
    
    return await getQueryResultsWithCache(query, 15); // 15 minutes cache
  } catch (error) {
    console.error('Error fetching variants:', error);
    throw error;
  }
}

/**
 * Edit a variant
 */
export async function editModelVariant(modelId, variantId, updateData) {
  try {
    const { ram, storage, basePrice } = updateData;
    await firestore()
      .collection('mobilemodelslist')
      .doc(modelId)
      .collection('variants')
      .doc(variantId)
      .update({
        ...(ram && { ram }),
        ...(storage && { storage }),
        ...(basePrice && { basePrice: Number(basePrice) }),
        ...(updateData.minPrice !== undefined && { minPrice: Number(updateData.minPrice) }),
        updatedAt: firestore.FieldValue.serverTimestamp()
      });
    return true;
  } catch (error) {
    console.error('Error updating variant:', error);
    throw error;
  }
}

/**
 * Delete a variant
 */
export async function deleteModelVariant(modelId, variantId) {
  try {
    await firestore()
      .collection('mobilemodelslist')
      .doc(modelId)
      .collection('variants')
      .doc(variantId)
      .delete();
    return true;
  } catch (error) {
    console.error('Error deleting variant:', error);
    throw error;
  }
}

/**
 * Update default defect percentages
 */
export async function updateDefaultDefectPercentages(percentages) {
  try {
    await firestore()
      .collection('mobilemodelslist')
      .doc('defaultDefectPercentages')
      .set({
        percentages,
        updatedAt: firestore.FieldValue.serverTimestamp()
      });
    return true;
  } catch (error) {
    console.error('Error updating default defect percentages:', error);
    throw error;
  }
}

/**
 * Initialize or update default defect percentages in Firestore
 */
export async function initializeDefaultDefectPercentages(defaultPercentages) {
  try {
    await firestore()
      .collection('mobilemodelslist')
      .doc('defaultDefectPercentages')
      .set({
        percentages: defaultPercentages,
        updatedAt: firestore.FieldValue.serverTimestamp()
      });
    return true;
  } catch (error) {
    console.error('Error initializing default defect percentages:', error);
    throw error;
  }
}

/**
 * Get default defect percentages
 */
export async function getDefaultDefectPercentages() {
  try {
    const doc = await firestore()
      .collection('mobilemodelslist')
      .doc('defaultDefectPercentages')
      .get();
    
    // Get stored percentages or use DEFAULT_DEFECT_PERCENTAGES as fallback
    const storedPercentages = doc.exists ? doc.data().percentages : DEFAULT_DEFECT_PERCENTAGES;
    
    // Ensure all new battery health ranges are included
    const updatedPercentages = {
      ...storedPercentages,
      // Add new battery health ranges if they don't exist or are 0
      battery_health_80_85: storedPercentages.battery_health_80_85 || 10,
      battery_health_85_90: storedPercentages.battery_health_85_90 || 15,
      battery_health_90_95: storedPercentages.battery_health_90_95 || 20,
      battery_health_95_100: storedPercentages.battery_health_95_100 || 25,
    };
    
    // Remove old battery_health if it exists
    if (updatedPercentages.battery_health !== undefined) {
      delete updatedPercentages.battery_health;
    }
    
    return updatedPercentages;
  } catch (error) {
    console.error('Error fetching default defect percentages:', error);
    throw error;
  }
}

/**
 * Get variant defect percentages
 * @param {string} modelId
 * @param {string} variantId
 * @param {string} deviceType
 * @returns {object}
 */
export async function getVariantDefectPercentages(modelId, variantId, deviceType = 'mobile') {
  try {
    const collectionName = deviceType === 'tablet' ? 'tabletmodelslist' : 'mobilemodelslist';
    const doc = await firestore()
      .collection(collectionName)
      .doc(modelId)
      .collection('variants')
      .doc(variantId)
      .get();

    if (!doc.exists) {
      const defaults = await getDefaultDefectPercentages();
      return defaults;
    }

    const variantPercentages = doc.data()?.defectPercentages || await getDefaultDefectPercentages();
    
    // Ensure all new battery health ranges are included
    const updatedPercentages = {
      ...variantPercentages,
      // Add new battery health ranges if they don't exist or are 0
      battery_health_80_85: variantPercentages.battery_health_80_85 || 10,
      battery_health_85_90: variantPercentages.battery_health_85_90 || 15,
      battery_health_90_95: variantPercentages.battery_health_90_95 || 20,
      battery_health_95_100: variantPercentages.battery_health_95_100 || 25,
    };
    
    // Remove old battery_health if it exists
    if (updatedPercentages.battery_health !== undefined) {
      delete updatedPercentages.battery_health;
    }
    
    return updatedPercentages;
  } catch (error) {
    console.error('Error fetching variant defect percentages:', error);
    throw error;
  }
}

/**
 * Update variant defect percentages
 */
export async function updateVariantDefectPercentages(modelId, variantId, percentages) {
  try {
    await firestore()
      .collection('mobilemodelslist')
      .doc(modelId)
      .collection('variants')
      .doc(variantId)
      .update({
        defectPercentages: percentages,
        updatedAt: firestore.FieldValue.serverTimestamp()
      });
    return true;
  } catch (error) {
    console.error('Error updating variant defect percentages:', error);
    throw error;
  }
}

/**
 * Update defect percentages for all variants of a model
 */
export async function updateAllVariantsDefectPercentages(modelId, percentages) {
  try {
    // Get all variants for the model
    const variantsSnapshot = await firestore()
      .collection('mobilemodelslist')
      .doc(modelId)
      .collection('variants')
      .get();

    // Update each variant's defect percentages
    const batch = firestore().batch();
    variantsSnapshot.docs.forEach(doc => {
      batch.update(doc.ref, {
        defectPercentages: percentages,
        updatedAt: firestore.FieldValue.serverTimestamp()
      });
    });

    await batch.commit();
    return true;
  } catch (error) {
    console.error('Error updating all variants defect percentages:', error);
    throw error;
  }
}

/**
 * Update min price for all variants of a model
 */
export async function updateAllVariantsMinPrice(modelId, minPrice) {
  try {
    const variantsSnapshot = await firestore()
      .collection('mobilemodelslist')
      .doc(modelId)
      .collection('variants')
      .get();

    const batch = firestore().batch();
    variantsSnapshot.docs.forEach(doc => {
      const data = doc.data();
      // Only update if current minPrice is 0 or doesn't exist
      if (!data.minPrice || Number(data.minPrice) === 0) {
        batch.update(doc.ref, {
          minPrice: Number(minPrice),
          updatedAt: firestore.FieldValue.serverTimestamp()
        });
      }
    });

    await batch.commit();
    return true;
  } catch (error) {
    console.error('Error updating all variants min price:', error);
    throw error;
  }
}
