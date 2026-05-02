import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions";
import { arrayUnion, arrayRemove } from 'firebase/firestore';
import { firestore } from '@react-native-firebase/firestore';

export const firebaseConfig = {
  apiKey: "AIzaSyAylLvgrdmerQFuKgsOFjEG9ylmEQewDbg",
  authDomain: "mobifix-4a6b9.firebaseapp.com",
  projectId: "mobifix-4a6b9",
  storageBucket: "mobifix-4a6b9.appspot.com",
  messagingSenderId: "745305028052",
  appId: "1:745305028052:web:d4c2b451fae0b314c25241",
  measurementId: "G-40BJHYXH0Q"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const functions = getFunctions(app, 'us-central1');

firestore().settings({
  cacheSizeBytes: firestore.CACHE_SIZE_UNLIMITED
});

firestore().enablePersistence()
  .catch((err) => {
    console.log('Persistence error:', err);
  });

export { db, storage, app, functions, arrayUnion, arrayRemove };