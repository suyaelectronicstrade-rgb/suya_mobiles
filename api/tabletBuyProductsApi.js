import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { uploadImageAndGetUrl } from './productApi';
import { DEFAULT_DEFECT_PERCENTAGES } from '../src/helpers/list';

// Helper function for cached queries
async function getQueryResultsWithCache(query, cacheExpiry = 5) {
    try {
        const snapshot = await query.get();
        
        // Transform the query results
        const results = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            results.push({
                id: doc.id,
                ...data,
                // Convert timestamps to Date objects
                createdAt: data.createdAt?.toDate(),
                updatedAt: data.updatedAt?.toDate(),
                // Ensure numeric values are properly converted
                basePrice: data.basePrice ? Number(data.basePrice) : null
            });
        });

        return results;
    } catch (error) {
        throw error;
    }
}

export async function createTabletModelList(modelData) {
    try {
        const { brandId, name, basePrice, imageUri } = modelData;
        if (!brandId || !name || !basePrice) throw new Error('Missing required fields');

        const modelRef = await firestore().collection('tabletmodelslist').add({
            brandId,
            name,
            basePrice: Number(basePrice),
            minPrice: modelData.minPrice ? Number(modelData.minPrice) : 0,
            createdAt: firestore.FieldValue.serverTimestamp(),
            updatedAt: firestore.FieldValue.serverTimestamp(),
            imageUrl: null
        });

        if (imageUri) {
            try {
                const imageUrl = await uploadTabletModelListImage(imageUri, modelRef.id);
                await modelRef.update({ imageUrl });
            } catch (imageError) {
                console.error('Image upload failed:', imageError);
            }
        }

        return modelRef.id;
    } catch (error) {
        throw error;
    }
}

export async function editTabletModelList(modelId, updateData) {
    try {
        const { name, basePrice, imageUri } = updateData;
        const updateObj = {
            updatedAt: firestore.FieldValue.serverTimestamp()
        };
        if (name) updateObj.name = name;
        if (basePrice) updateObj.basePrice = Number(basePrice);
        if (updateData.minPrice !== undefined) updateObj.minPrice = Number(updateData.minPrice);

        if (imageUri) {
            const imageUrl = await uploadTabletModelListImage(imageUri, modelId);
            updateObj.imageUrl = imageUrl;
        }

        await firestore().collection('tabletmodelslist').doc(modelId).update(updateObj);
        return true;
    } catch (error) {
        throw error;
    }
}

export async function deleteTabletModelList(modelId) {
    try {
        await firestore().collection('tabletmodelslist').doc(modelId).delete();
        return true;
    } catch (error) {
        throw error;
    }
}

export async function getTabletModelsList(brandId) {
    try {
        const query = firestore()
            .collection('tabletmodelslist')
            .where('brandId', '==', brandId)
            .orderBy('createdAt', 'desc');

        const snapshot = await query.get();
        
        // Transform data consistently
        const models = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            basePrice: Number(doc.data().basePrice || 0),
            createdAt: doc.data().createdAt?.toDate(),
            updatedAt: doc.data().updatedAt?.toDate()
        }));

        return models;
    } catch (error) {
        console.error('Error fetching tablet models:', error);
        throw error;
    }
}

export async function createTabletVariant(modelId, variantData) {
    try {
        const { ram, storage, basePrice } = variantData;
        if (!modelId || !ram || !storage || !basePrice) {
            throw new Error('Missing required fields');
        }

        const defaultDefects = await getTabletDefaultDefectPercentages();

        const variantRef = await firestore()
            .collection('tabletmodelslist')
            .doc(modelId)
            .collection('variants')
            .add({
                ram,
                storage,
                basePrice: Number(basePrice),
                minPrice: variantData.minPrice ? Number(variantData.minPrice) : 0,
                defectPercentages: defaultDefects,
                createdAt: firestore.FieldValue.serverTimestamp(),
                updatedAt: firestore.FieldValue.serverTimestamp()
            });

        return variantRef.id;
    } catch (error) {
        throw error;
    }
}

export async function getTabletVariants(modelId) {
    try {
        const snapshot = await firestore()
            .collection('tabletmodelslist')
            .doc(modelId)
            .collection('variants')
            .orderBy('createdAt', 'desc')
            .get();
        
        // Transform data consistently
        const variants = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            basePrice: Number(doc.data().basePrice || 0),
            createdAt: doc.data().createdAt?.toDate(),
            updatedAt: doc.data().updatedAt?.toDate()
        }));

        return variants;
    } catch (error) {
        console.error('Error fetching tablet variants:', error);
        throw error;
    }
}

export async function editTabletVariant(modelId, variantId, updateData) {
    try {
        const { ram, storage, basePrice } = updateData;
        await firestore()
            .collection('tabletmodelslist')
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
        throw error;
    }
}

export async function deleteTabletVariant(modelId, variantId) {
    try {
        await firestore()
            .collection('tabletmodelslist')
            .doc(modelId)
            .collection('variants')
            .doc(variantId)
            .delete();
        return true;
    } catch (error) {
        throw error;
    }
}

export async function getTabletDefaultDefectPercentages() {
    try {
        const doc = await firestore()
            .collection('tabletmodelslist')
            .doc('defaultDefectPercentages')
            .get();
        
        const storedPercentages = doc.exists ? doc.data().percentages : DEFAULT_DEFECT_PERCENTAGES;
        
        const updatedPercentages = {
            ...storedPercentages,
            battery_health_80_85: storedPercentages.battery_health_80_85 || 10,
            battery_health_85_90: storedPercentages.battery_health_85_90 || 15,
            battery_health_90_95: storedPercentages.battery_health_90_95 || 20,
            battery_health_95_100: storedPercentages.battery_health_95_100 || 25,
        };
        
        if (updatedPercentages.battery_health !== undefined) {
            delete updatedPercentages.battery_health;
        }
        
        return updatedPercentages;
    } catch (error) {
        throw error;
    }
}

export async function getTabletVariantDefectPercentages(modelId, variantId) {
    try {
        const doc = await firestore()
            .collection('tabletmodelslist')
            .doc(modelId)
            .collection('variants')
            .doc(variantId)
            .get();

        if (!doc.exists) {
            return await getTabletDefaultDefectPercentages();
        }

        const variantPercentages = doc.data()?.defectPercentages || await getTabletDefaultDefectPercentages();
        
        const updatedPercentages = {
            ...variantPercentages,
            battery_health_80_85: variantPercentages.battery_health_80_85 || 10,
            battery_health_85_90: variantPercentages.battery_health_85_90 || 15,
            battery_health_90_95: variantPercentages.battery_health_90_95 || 20,
            battery_health_95_100: variantPercentages.battery_health_95_100 || 25,
        };
        
        if (updatedPercentages.battery_health !== undefined) {
            delete updatedPercentages.battery_health;
        }
        
        return updatedPercentages;
    } catch (error) {
        throw error;
    }
}

export async function updateTabletVariantDefectPercentages(modelId, variantId, percentages) {
    try {
        await firestore()
            .collection('tabletmodelslist')
            .doc(modelId)
            .collection('variants')
            .doc(variantId)
            .update({
                defectPercentages: percentages,
                updatedAt: firestore.FieldValue.serverTimestamp()
            });
        return true;
    } catch (error) {
        throw error;
    }
}

export async function updateAllTabletVariantsDefectPercentages(modelId, percentages) {
    try {
        const variantsSnapshot = await firestore()
            .collection('tabletmodelslist')
            .doc(modelId)
            .collection('variants')
            .get();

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
        throw error;
    }
}

async function uploadTabletModelListImage(uri, modelId) {
    try {
        const docId = String(modelId);
        const currentUser = auth().currentUser;
        if (!currentUser) {
            throw new Error('User must be authenticated to upload images');
        }

        const url = await uploadImageAndGetUrl(uri, 'tabletmodelslist', docId);
        if (!url) throw new Error('Failed to get download URL');
        
        await firestore().collection('tabletmodelslist').doc(docId).update({
            imageUrl: url,
            updatedAt: firestore.FieldValue.serverTimestamp()
        });

        return url;
    } catch (error) {
        throw new Error('Failed to upload image: ' + error.message);
    }
}

export async function updateAllTabletVariantsMinPrice(modelId, minPrice) {
    try {
        const variantsSnapshot = await firestore()
            .collection('tabletmodelslist')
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
        throw error;
    }
}
