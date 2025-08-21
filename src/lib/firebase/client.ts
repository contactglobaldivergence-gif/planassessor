
import { initializeApp, getApps, getApp } from 'firebase/app';

const firebaseConfig = {
  "projectId": "planassessor",
  "appId": "1:902777492344:web:cc26a7394312cab8786e8d",
  "storageBucket": "planassessor.firebasestorage.app",
  "apiKey": "AIzaSyClnNPxe35zW7G7uBK7PyL8cRSCrqPqypE",
  "authDomain": "planassessor.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "902777492344"
};

// Initialize Firebase
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
