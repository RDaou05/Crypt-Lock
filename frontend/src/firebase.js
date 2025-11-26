import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCXD9sS5sYfKqXoolHcHo7OLIuygruAkN0",
  authDomain: "crypt-lock.firebaseapp.com",
  projectId: "crypt-lock",
  storageBucket: "crypt-lock.firebasestorage.app",
  messagingSenderId: "114452543072",
  appId: "1:114452543072:web:e5e67e7f05d20ccc7eb505"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
