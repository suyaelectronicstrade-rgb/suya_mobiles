import firestore from '@react-native-firebase/firestore';

// Fetch all pincodes from Firebase Firestore
export const fetchPincodes = async () => {
  try {
    const locationsRef = firestore().collection('locations');
    const snapshot = await locationsRef.get();
    
    const pincodes = [];
    snapshot.forEach(doc => {
      if (doc.data().Pincode) {
        pincodes.push(doc.data().Pincode);
      }
    });
    
    return [...new Set(pincodes)]; // Return unique pincodes
  } catch (error) {
    console.error('Error fetching pincodes:', error);
    return [];
  }
};

// Validate if a pincode is serviceable
export const validateServiceablePincode = async (pincode) => {
  try {
    const pincodes = await fetchPincodes();
    const isServiceable = pincodes.includes(pincode);

    return {
      isServiceable,
      message: isServiceable 
        ? 'Delivery available' 
        : 'Sorry, we currently do not deliver to this location'
    };
  } catch (error) {
    console.error("Error checking serviceable location:", error);
    return { 
      isServiceable: false, 
      message: 'Error checking delivery availability' 
    };
  }
};