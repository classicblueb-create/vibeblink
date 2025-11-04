// Fix: Use Firebase v9 compat libraries to support v8 syntax.
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore"; // Import Firestore

// Your web app's Firebase configuration from the user prompt
const firebaseConfig = {
  apiKey: "AIzaSyAPlBZ_Y0-I6cT0H0F2QW3v0W57qQOAbQ0",
  authDomain: "vybes-studio.firebaseapp.com",
  projectId: "vybes-studio",
  storageBucket: "vybes-studio.firebasestorage.app",
  messagingSenderId: "12806922141",
  appId: "1:12806922141:web:81db204f7ec8e31d301974",
  measurementId: "G-2FBHBNS4SQ"
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const auth = firebase.auth();
export const db = firebase.firestore(); // Export Firestore instance
export default firebase;