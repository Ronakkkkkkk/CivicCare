import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  arrayUnion, 
  arrayRemove, 
  increment, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  addDoc
} from "firebase/firestore";

// Config loaded from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyBOnjqgj0PpexB-xZiymIa1PMt9VUqPLzM",
  authDomain: "algebraic-effect-npsvl.firebaseapp.com",
  projectId: "algebraic-effect-npsvl",
  storageBucket: "algebraic-effect-npsvl.firebasestorage.app",
  messagingSenderId: "844011006312",
  appId: "1:844011006312:web:9b7ca7a71a72ffcf21cedd"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  arrayUnion,
  arrayRemove,
  increment,
  query,
  orderBy,
  limit,
  onSnapshot,
  addDoc
};
export type { FirebaseUser };
