import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyDrzN_zO7cPmieTxggBVVFaSm1JrN0NteI",
    authDomain: "superadmin-f183a.firebaseapp.com",
    projectId: "superadmin-f183a",
    storageBucket: "superadmin-f183a.firebasestorage.app",
    messagingSenderId: "100085434886",
    appId: "1:100085434886:web:5443e6dc165e90225dd187",
    measurementId: "G-WPFNYBSW72"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        return result.user;
    } catch (error) {
        console.error("Error signing in with Google", error);
        throw error;
    }
};

export { auth };
