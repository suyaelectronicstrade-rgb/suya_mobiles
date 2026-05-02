import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { generateUserId } from '../src/helpers/idGenerator';

// Store IDs will be loaded from Firestore config collection
let storeID = {};

// Cache for users
const userCache = {
  data: null,
  timestamp: 0,
  ttl: 5 * 60 * 1000 // 5 minutes
};

/**
 * Load store IDs from Firestore config collection
 * @returns {object} Store IDs object
 */
export async function loadStoreIds(forceRefresh = false) {
  try {
    // Force a fresh read from Firestore if requested
    const configDoc = forceRefresh 
      ? await firestore().collection('config').doc('storeIds').get({ source: 'server' })
      : await firestore().collection('config').doc('storeIds').get();
    
    if (configDoc.exists) {
      const data = configDoc.data();
      const storeIds = data.storeIds || {};
      console.log('Loaded store IDs from Firestore:', storeIds);
      // Update local cache
      storeID = storeIds;
      return storeIds;
    } else {
      // Config document doesn't exist, create it with empty store IDs
      await firestore().collection('config').doc('storeIds').set({
        storeIds: {},
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp()
      });
      storeID = {};
      return {};
    }
  } catch (error) {
    console.error('Error loading store IDs:', error);
    // Return empty object if there's an error
    return {};
  }
}

/**
 * Save store IDs to Firestore config collection
 * @param {object} storeIds - Store IDs object to save
 */
export async function saveStoreIds(storeIds) {
  try {
    console.log('Saving store IDs to Firestore:', storeIds);
    await firestore().collection('config').doc('storeIds').set({
      storeIds: storeIds,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });
    
    // Update local storeID variable
    storeID = storeIds;
    console.log('Store IDs saved successfully, local cache updated');
  } catch (error) {
    console.error('Error saving store IDs:', error);
    throw new Error('Failed to save store IDs. Please try again.');
  }
}

/**
 * Add a new store ID to the configuration
 * @param {string} storeId - New store ID to add
 */
export async function addStoreId(storeId) {
  try {
    // Load current store IDs
    const currentStoreIds = await loadStoreIds();
    
    // Check if store ID already exists
    const storeIdValues = Object.values(currentStoreIds);
    if (storeIdValues.includes(storeId)) {
      throw new Error('Store ID already exists');
    }
    
    // Add new store ID
    const newKey = (Object.keys(currentStoreIds).length + 1).toString();
    const updatedStoreIds = {
      ...currentStoreIds,
      [newKey]: storeId
    };
    
    // Save updated store IDs
    await saveStoreIds(updatedStoreIds);
  } catch (error) {
    console.error('Error adding store ID:', error);
    throw error;
  }
}

/**
 * Delete a store ID from the configuration
 * @param {string} storeId - Store ID to delete
 */
export async function deleteStoreId(storeId) {
  try {
    console.log('Starting deleteStoreId for:', storeId);
    
    // Load current store IDs
    const currentStoreIds = await loadStoreIds();
    console.log('Current store IDs:', currentStoreIds);
    
    // Find the key for the store ID to delete
    const keyToDelete = Object.keys(currentStoreIds).find(key => currentStoreIds[key] === storeId);
    console.log('Key to delete:', keyToDelete);
    
    if (!keyToDelete) {
      throw new Error('Store ID not found');
    }
    
    // Check if any users are assigned to this store ID
    const usersWithStoreId = await firestore()
      .collection('users')
      .where('storeId', '==', storeId)
      .limit(1)
      .get();
    
    console.log('Users with store ID:', usersWithStoreId.size);
    
    if (!usersWithStoreId.empty) {
      throw new Error('Cannot delete store ID. Some users are still assigned to this store ID. Please reassign users first.');
    }
    
    // Remove the store ID
    const { [keyToDelete]: deleted, ...updatedStoreIds } = currentStoreIds;
    console.log('Updated store IDs after deletion:', updatedStoreIds);
    
    // Save updated store IDs
    await saveStoreIds(updatedStoreIds);
    
    console.log('Store ID deleted successfully:', storeId);
  } catch (error) {
    console.error('Error deleting store ID:', error);
    throw error;
  }
}

/**
 * Check if user has store ID assigned and verified
 * @param {string} userId - User ID to check
 * @returns {boolean} True if user has store ID assigned and verified
 */
export async function checkUserStoreId(userId) {
  try {
    // First try to get user by uid (Firebase Auth UID)
    let userDoc = await firestore().collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      // If not found by uid, try to find by phone number
      const currentUser = auth().currentUser;
      if (currentUser) {
        const phoneNumber = currentUser.phoneNumber?.replace('+91', '');
        if (phoneNumber) {
          const userSnap = await firestore()
            .collection('users')
            .where('phoneNumber', '==', phoneNumber)
            .limit(1)
            .get();
          
          if (!userSnap.empty) {
            userDoc = userSnap.docs[0];
          }
        }
      }
    }
    
    if (userDoc && userDoc.exists) {
      const userData = userDoc.data();
      return userData.storeId && userData.storeIdVerified === true;
    }
    return false;
  } catch (error) {
    console.error('Error checking user store ID:', error);
    return false;
  }
}

/**
 * Handles user authentication via mobile number
 * @param {string} mobileNumber - User's mobile number
 * @param {string} otp - One-time password (optional for initial call)
 * @param {object} confirmationResult - Firebase confirmation object
 * @returns {object} User data and role
 */
export async function loginWithMobile(mobileNumber, otp, user = null) {
  try {
    // If no OTP provided, we're just initializing the user after auto-verification
    if (!otp && user) {
      const userId = user.uid;
      const phoneNumber = user.phoneNumber.replace('+91', '');

      // Check for existing user
      const existingUserSnap = await firestore()
        .collection('users')
        .where('phoneNumber', '==', phoneNumber)
        .limit(1)
        .get();

      let userData;
      let userRef;

      if (!existingUserSnap.empty) {
        const doc = existingUserSnap.docs[0];
        userData = doc.data();
        userRef = firestore().collection('users').doc(userId);
      } else {
        const uniqueId = await generateUniqueUserId();
        userData = {
          uid: userId,
          userId: uniqueId,
          phoneNumber,
          role: 'user',
          createdAt: firestore.FieldValue.serverTimestamp()
        };
        userRef = firestore().collection('users').doc(userId);
      }

      // Update last login time
      await userRef.set({
        ...userData,
        lastLogin: firestore.FieldValue.serverTimestamp(),
      }, { merge: true });

      return { role: userData.role, user };
    }

    // For manual OTP confirmation, return just the confirmation object
    if (!otp) {
      return null;
    }

    throw new Error('Invalid authentication flow');
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

/**
 * Verify store ID for admin/subadmin users after OTP verification
 * @param {string} userId - User ID
 * @param {string} storeId - Store ID to verify
 * @returns {object} Verification result
 */
export async function verifyStoreIdForUser(userId, storeId) {
  try {
    // First try to get user by uid (Firebase Auth UID)
    let userDoc = await firestore().collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      // If not found by uid, try to find by phone number
      const currentUser = auth().currentUser;
      if (currentUser) {
        const phoneNumber = currentUser.phoneNumber?.replace('+91', '');
        if (phoneNumber) {
          const userSnap = await firestore()
            .collection('users')
            .where('phoneNumber', '==', phoneNumber)
            .limit(1)
            .get();
          
          if (!userSnap.empty) {
            userDoc = userSnap.docs[0];
          }
        }
      }
    }
    
    if (!userDoc || !userDoc.exists) {
      throw new Error('User not found');
    }

    const userData = userDoc.data();
    
    // Check if user is admin or subadmin
    if (userData.role !== 'admin' && userData.role !== 'subadmin') {
      return { verified: true, role: userData.role }; // Regular users don't need store ID verification
    }

    // Admin/subadmin users must have a store ID assigned
    if (!userData.storeId) {
      throw new Error('Store ID not assigned. Please contact administrator.');
    }
    
    // Verify store ID matches
    if (userData.storeId.toUpperCase() !== storeId.toUpperCase()) {
      throw new Error('Invalid store ID. Please enter the correct store ID assigned to you.');
    }

    // Mark store ID as verified
    await firestore().collection('users').doc(userDoc.id).update({
      storeIdVerified: true
    });

    return { verified: true, role: userData.role };
  } catch (error) {
    console.error('Store ID verification error:', error);
    throw error;
  }
}

/**
 * Creates a new user in the system
 * @param {object} userData - User data to create
 * @returns {string} User ID
 */
export async function createUser(userData) {
  try {
    const { name, phoneNumber, userId, role, storeId } = userData;
    
    // Check if user already exists
    const existingUser = await firestore()
      .collection('users')
      .where('phoneNumber', '==', phoneNumber)
      .limit(1)
      .get();

    if (!existingUser.empty) {
      throw new Error('User with this phone number already exists');
    }

    // Check if userId already exists
    const existingUserId = await firestore()
      .collection('users')
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (!existingUserId.empty) {
      throw new Error('User ID already exists');
    }

    // Create new user document
    const newUserData = {
      name,
      phoneNumber,
      userId,
      role: role || 'user',
      storeId: storeId || '',
      createdAt: firestore.FieldValue.serverTimestamp(),
      lastLogin: firestore.FieldValue.serverTimestamp(),
    };

    const userRef = await firestore().collection('users').add(newUserData);
    return userRef.id;
  } catch (error) {
    console.error("Error creating user:", error);
    throw error;
  }
}

/**
 * Verifies store ID for admin/subadmin login
 * @param {string} storeId - Store ID to verify
 * @returns {boolean} Whether store ID is valid
 */
export function verifyStoreId(storeId) {
  return Object.values(storeID).includes(storeId);
}

/**
 * Gets available store IDs
 * @returns {object} Store ID mapping
 */
export function getStoreIds() {
  return storeID;
}

async function generateUniqueUserId() {
  let uniqueId;
  let isUnique = false;
  while (!isUnique) {
    uniqueId = generateUserId();
    const existingUser = await firestore()
      .collection('users')
      .where('userId', '==', uniqueId)
      .get();
    if (existingUser.empty) {
      isUnique = true;
    }
  }
  return uniqueId;
}

/**
 * Validates user's authentication token and role
 * @param {string} token - User's authentication token
 * @param {string} role - Expected user role
 * @returns {object} Validation result and user data
 */
export async function validateToken(token, role) {
  try {
    // First try to get user by token (uid)
    const userDoc = await firestore()
      .collection('users')
      .doc(token)
      .get();

    if (!userDoc.exists) {
      // If not found by uid, try finding by phoneNumber
      const usersRef = await firestore()
        .collection('users')
        .where('uid', '==', token)
        .limit(1)
        .get();

      if (usersRef.empty) {
        throw new Error('User not found');
      }

      const userData = usersRef.docs[0].data();
      if (userData.role !== role) {
        throw new Error('Invalid role');
      }

      return { isValid: true, user: userData };
    }

    const userData = userDoc.data();
    if (userData.role !== role) {
      throw new Error('Invalid role');
    }

    return { isValid: true, user: userData };
  } catch (error) {
    console.error("Error validating token:", error);
    return { isValid: false, error: error.message };
  }
}

/**
 * Fetches all users from the database
 * Used in admin panel for user management
 * @returns {Array} List of user objects
 */
export async function getAllUsers() {
  try {
    // Return cached data if valid
    if (userCache.data && Date.now() - userCache.timestamp < userCache.ttl) {
      return userCache.data;
    }

    const snapshot = await firestore()
      .collection('users')
      .where('role', '==', 'user')
      .get();

    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Update cache
    userCache.data = users;
    userCache.timestamp = Date.now();

    return users;
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

/**
 * Fetches all users from the database and sets up real-time updates
 * @param {Function} onUpdate - Callback function for real-time updates
 * @param {Function} onError - Callback function for handling errors
 * @returns {Function} Unsubscribe function
 */
export function subscribeToUsers(onUpdate, onError) {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      onError(new Error('Authentication required'));
      return () => {};
    }

    return firestore()
      .collection('users')
      .doc(currentUser.uid)
      .onSnapshot(
        async (userDoc) => {
          try {
            // First verify if the user is admin
            if (!userDoc.exists || (userDoc.data().role !== 'admin' && userDoc.data().role !== 'subadmin')) {
              onError(new Error('Admin access required'));
              return;
            }

            // If admin/subadmin, subscribe to all users
            const unsubscribe = firestore()
              .collection('users')
              .orderBy('createdAt', 'desc')
              .onSnapshot(
                (snapshot) => {
                  const users = snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                      id: doc.id,
                      ...data,
                      userId: data.userId || `MBID${doc.id.slice(-4)}`,
                      phone: data.phoneNumber || data.phone || '',
                      phoneNumber: data.phoneNumber || data.phone || '',
                      joined: data.createdAt?.toDate().toLocaleString() || ''
                    };
                  });
                  onUpdate(users);
                },
                (error) => {
                  console.error("Users subscription error:", error);
                  onError(error);
                }
              );

            return () => unsubscribe();
          } catch (error) {
            console.error("Error in admin verification:", error);
            onError(error);
          }
        },
        (error) => {
          console.error("User document subscription error:", error);
          onError(error);
        }
      );
  } catch (error) {
    console.error("Subscribe to users error:", error);
    onError(error);
    return () => {};
  }
}

/**
 * Updates a user's role in the system
 * @param {string} userId - User's unique identifier
 * @param {string} newRole - New role to assign
 * @returns {boolean} Success status
 */
export async function updateUserRole(userId, newRole) {
  try {
    await firestore().collection('users').doc(userId).update({ role: newRole });
    return true;
  } catch (error) {
    console.error("Error updating role:", error);
    throw error;
  }
}

/**
 * Removes a user from the system
 * @param {string} userId - User's unique identifier
 * @returns {boolean} Success status
 */
export async function deleteUser(userId) {
  try {
    await firestore().collection('users').doc(userId).delete();
    return true;
  } catch (error) {
    console.error("Error deleting user:", error);
    throw error;
  }
}

/**
 * Updates user's profile information
 * @param {string} userId - User's ID
 * @param {object} userData - User data to update
 * @returns {boolean} Success status
 */
export async function updateUserProfile(userId, userData) {
  try {
    const userRef = firestore().collection('users').doc(userId);
    await userRef.update({
      ...userData,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
}

/**
 * Updates user's profile picture
 * @param {string} userId - User's ID
 * @param {string} imageUri - Local path to image file
 * @returns {string} Download URL of uploaded image
 */
export async function updateProfileImage(userId, imageUri) {
  try {
    const uploadUri = Platform.OS === 'ios' ? imageUri.replace('file://', '') : imageUri;
    const reference = storage().ref(`profiles/${userId}/profile.jpg`);
    await reference.putFile(uploadUri);
    const url = await reference.getDownloadURL();

    // Update user document with new image URL
    await firestore().collection('users').doc(userId).update({
      profileImage: url,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });

    return url;
  } catch (error) {
    console.error("Error updating profile image:", error);
    throw error;
  }
}

/**
 * Adds a new address for the user
 * @param {string} userId - User's ID
 * @param {object} addressData - Address information
 * @returns {string} Address ID
 */
export async function addUserAddress(userId, addressData) {
  try {
    const userRef = firestore().collection('users').doc(userId);
    const addressesRef = userRef.collection('addresses');

    const newAddress = {
      ...addressData,
      createdAt: firestore.FieldValue.serverTimestamp(),
      updatedAt: firestore.FieldValue.serverTimestamp()
    };

    const addressDoc = await addressesRef.add(newAddress);
    return addressDoc.id;
  } catch (error) {
    console.error("Error adding address:", error);
    throw error;
  }
}

/**
 * Updates an existing address
 * @param {string} userId - User's ID
 * @param {string} addressId - Address ID
 * @param {object} addressData - Updated address data
 * @returns {boolean} Success status
 */
export async function updateUserAddress(userId, addressId, addressData) {
  try {
    const addressRef = firestore()
      .collection('users')
      .doc(userId)
      .collection('addresses')
      .doc(addressId);

    await addressRef.update({
      ...addressData,
      updatedAt: firestore.FieldValue.serverTimestamp()
    });

    return true;
  } catch (error) {
    console.error("Error updating address:", error);
    throw error;
  }
}

/**
 * Deletes an address
 * @param {string} userId - User's ID
 * @param {string} addressId - Address ID
 * @returns {boolean} Success status
 */
export async function deleteUserAddress(userId, addressId) {
  try {
    await firestore()
      .collection('users')
      .doc(userId)
      .collection('addresses')
      .doc(addressId)
      .delete();

    return true;
  } catch (error) {
    console.error("Error deleting address:", error);
    throw error;
  }
}

/**
 * Gets all addresses for a user
 * @param {string} userId - User's ID
 * @returns {Array} List of addresses
 */
export async function getUserAddresses(userId) {
  try {
    const snapshot = await firestore()
      .collection('users')
      .doc(userId)
      .collection('addresses')
      .orderBy('createdAt', 'desc')
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching addresses:", error);
    throw error;
  }
}

/**
 * Sets up real-time updates for user's addresses
 * @param {string} userId - User's ID
 * @param {Function} onUpdate - Callback for updates
 * @param {Function} onError - Callback for errors
 * @returns {Function} Unsubscribe function
 */
export function subscribeToUserAddresses(userId, onUpdate, onError) {
  return firestore()
    .collection('users')
    .doc(userId)
    .collection('addresses')
    .orderBy('createdAt', 'desc')
    .onSnapshot(
      (snapshot) => {
        const addresses = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        onUpdate(addresses);
      },
      (error) => {
        console.error("Error in address subscription:", error);
        onError(error);
      }
    );
}

export const getCurrentUser = async () => {
  try {
    const currentUser = auth().currentUser;

    if (!currentUser) {
      return { user: null, isAdmin: false };
    }

    // Get user data from Firestore
    const userDoc = await firestore()
      .collection('users')
      .doc(currentUser.uid)
      .get();

    if (userDoc.exists) {
      const userData = userDoc.data();
      return {
        user: {
          uid: currentUser.uid,
          email: currentUser.email,
          phoneNumber: currentUser.phoneNumber?.replace('+91', ''),
          ...userData
        },
        isAdmin: userData.role === 'admin'
      };
    } else {
      // If no user document exists, return basic info
      return {
        user: {
          uid: currentUser.uid,
          email: currentUser.email,
          phoneNumber: currentUser.phoneNumber?.replace('+91', ''),
          role: 'user'
        },
        isAdmin: false
      };
    }
  } catch (error) {
    console.error("Error getting current user:", error);
    return { user: null, isAdmin: false };
  }
};
