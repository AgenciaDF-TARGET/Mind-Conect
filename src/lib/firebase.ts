
import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getDatabase } from 'firebase/database';

const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyCRrNapubHv8kl1xlvrcUCeW2k_AkN0ZU4",
  authDomain: "conectamente-zb5kj.firebaseapp.com",
  databaseURL: "https://conectamente-zb5kj-default-rtdb.firebaseio.com",
  projectId: "conectamente-zb5kj",
  storageBucket: "conectamente-zb5kj.appspot.com",
  messagingSenderId: "642424357925",
  appId: "1:642424357925:web:0193e2c49b9fc7e2bb2bcc"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const rtdb = getDatabase(app);

export { app, auth, db, storage, rtdb };
