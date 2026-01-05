// Firebase SDK
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB6Zaft39COGEKu1mqDGCexNG0pBGU_yrY",
  authDomain: "builder-b9136.firebaseapp.com",
  projectId: "builder-b9136",
  storageBucket: "builder-b9136.firebasestorage.app",
  messagingSenderId: "1032507202554",
  appId: "1:1032507202554:web:2d5a421006eb9aa04ee243",
  measurementId: "G-C60H44Z2W6"
};

// Init
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const db = getFirestore(app);
export const auth = getAuth(app);
