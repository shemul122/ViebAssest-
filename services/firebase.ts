
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithRedirect, signOut, getRedirectResult } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB3RnDSqeTnX4CYq4ur4pFW_w4FgRmC13U",
  authDomain: "viebassest.firebaseapp.com",
  databaseURL: "https://viebassest-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "viebassest",
  storageBucket: "viebassest.firebasestorage.app",
  messagingSenderId: "813596493937",
  appId: "1:813596493937:web:01879a780129d03003b3d0",
  measurementId: "G-J8LXN9VTMZ"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Add Drive scope for history saving
googleProvider.addScope('https://www.googleapis.com/auth/drive.file');

export const signInWithGoogle = () => {
    // Using redirect instead of popup for better compatibility
    return signInWithRedirect(auth, googleProvider);
};

export const checkRedirectResult = () => {
    return getRedirectResult(auth);
}

export const logOut = () => {
    return signOut(auth);
};
