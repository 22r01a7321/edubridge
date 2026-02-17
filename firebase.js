import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBbgBqPaxBPM19EEH-dHg87Vw9uLer_erM",
  authDomain: "edubridge-demo-1c9c0.firebaseapp.com",
  projectId: "edubridge-demo-1c9c0",
  storageBucket: "edubridge-demo-1c9c0.firebasestorage.app",
  messagingSenderId: "984608572359",
  appId: "1:984608572359:web:23b7a7ad28ea2084b60fe2",
  measurementId: "G-TYXLRYTP89"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };