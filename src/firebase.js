import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBkwBX3pOS7U7cIC49m6q_SmnPtcUtBqdw",
  authDomain: "tutorweb-chat.firebaseapp.com",
  projectId: "tutorweb-chat",
  storageBucket: "tutorweb-chat.firebasestorage.app",
  messagingSenderId: "792784086967",
  appId: "1:792784086967:web:ca794f4a6775d67962ea32",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
