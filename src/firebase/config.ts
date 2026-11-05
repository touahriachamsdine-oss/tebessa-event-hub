
import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  "projectId": "tebessa-jutum",
  "appId": "1:774503282067:web:e6bc3a2e6016b6e4b9e466",
  "apiKey": "AIzaSyBqB1fx0__t91BEXK5sIKmISeXheQ0xRhU",
  "authDomain": "tebessa-jutum.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "774503282067"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const firestore = getFirestore(app);
