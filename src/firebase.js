
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  getAuth,
  GoogleAuthProvider
} from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBPAAqsPyRTjfdR2Ne2RlXphwyiBa3k8tw",
  authDomain: "fleure-store.firebaseapp.com",
  projectId: "fleure-store",
  storageBucket: "fleure-store.firebasestorage.app",
  messagingSenderId: "774125374706",
  appId: "1:774125374706:web:f4af73622d05cea9efd46b"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});
