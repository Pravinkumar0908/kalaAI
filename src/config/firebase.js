// src/config/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAObsETEXbhnk8QhnLE8e2zJ_AmV2Mdfz4",
  authDomain: "kalaai.firebaseapp.com",
  projectId: "kalaai",
  storageBucket: "kalaai.appspot.com", // ✅ yahan galti thi (.app nahi hoga, .appspot.com hoga)
  messagingSenderId: "808438158607",
  appId: "1:808438158607:web:9b6874591ecad44a161a7a",
  measurementId: "G-6SJZC87092"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
