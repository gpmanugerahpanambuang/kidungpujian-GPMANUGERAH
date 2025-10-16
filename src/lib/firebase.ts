// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB3OZtIRdpgkiSdEJRTM_UsUDu3tJapsS0",
  authDomain: "studio-7077568961-2d7f2.firebaseapp.com",
  databaseURL: "https://studio-7077568961-2d7f2-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "studio-7077568961-2d7f2",
  storageBucket: "studio-7077568961-2d7f2.appspot.com",
  messagingSenderId: "424348777563",
  appId: "1:424348777563:web:ce89c2686878be12bbd37e"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { db };
