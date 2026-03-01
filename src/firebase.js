// src/firebase.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyD51Y5khGQg22DgDXdEARYF399g1KnH-jY",
  authDomain: "e-relief-b22e6.firebaseapp.com",
  projectId: "e-relief-b22e6",
  storageBucket: "e-relief-b22e6.appspot.com", // ✅ important
  messagingSenderId: "988322491306",
  appId: "1:988322491306:web:b0a7b49aa8848897f699d3",
};

const app = initializeApp(firebaseConfig);

// Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;