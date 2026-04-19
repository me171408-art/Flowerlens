import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyDJAcU0HvXTf1KMtaCiuPkMdP2naubrb6Q',
  authDomain: 'flowerlens-d582b.firebaseapp.com',
  projectId: 'flowerlens-d582b',
  storageBucket: 'flowerlens-d582b.firebasestorage.app',
  messagingSenderId: '984648924934',
  appId: '1:984648924934:web:6110505c806b1ef4f0e887',
};

export const GOOGLE_WEB_CLIENT_ID = '984648924934-8klr9ht3107ofvmscg9a5m0qin8s6g4u.apps.googleusercontent.com';
export const FACEBOOK_APP_ID = ''; // Meta Developer Console'dan alın: developers.facebook.com

const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});
export const db = getFirestore(app);
export const storage = getStorage(app);
