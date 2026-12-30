import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';

// Firebase web config for project dairy-tracker-7eb1c. These values are public by design
// (they ship to every browser); data is protected by firestore.rules and the PIN login.
// Environment variables, if set on the host, take priority.
const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyBTD1NHQbScBL2zT-kiEwlYMuI0wGGLnf0',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'dairy-tracker-7eb1c.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'dairy-tracker-7eb1c',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'dairy-tracker-7eb1c.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '213297303158',
  appId: env.VITE_FIREBASE_APP_ID || '1:213297303158:web:b56179617dcab0d33f5957',
};

export const isConfigured = Boolean(config.apiKey && config.projectId && config.appId);

let app, auth, db;
if (isConfigured) {
  app = initializeApp(config);
  auth = getAuth(app);
  // Local cache keeps the app usable offline; writes sync when the phone is back online.
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
}
export { app, auth, db };
