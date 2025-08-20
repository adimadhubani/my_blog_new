import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
    apiKey: "AIzaSyC7EC1vxra4NO1vgQ5HNPKWy38y_evd6DY",
    authDomain: "lyena-blog-4a6dc.firebaseapp.com",
    projectId: "lyena-blog-4a6dc",
    storageBucket: "lyena-blog-4a6dc.firebasestorage.app",
    messagingSenderId: "491558916378",
    appId: "1:491558916378:web:091af98b0ca91153a45ca3",
    measurementId: "G-55QDJRWBGS"
  };


// const firebaseConfig = {
//   apiKey: "AIzaSyBXoluF6JvHhNRlI35F1OsZ_HRFEMP9l8s",
//   authDomain: "blog-app-dcb5a.firebaseapp.com",
//   projectId: "blog-app-dcb5a",
//   storageBucket: "blog-app-dcb5a.firebasestorage.app",
//   messagingSenderId: "806085107414",
//   appId: "1:806085107414:web:53d94828968e086667b377",
//   measurementId: "G-632PH8LYYB"
// };

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);