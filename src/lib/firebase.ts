// src/lib/firebase.ts

import { initializeApp } from "firebase/app";
import { getMessaging, isSupported } from "firebase/messaging";

const firebaseConfig = {
    apiKey: "AIzaSyAKksqFSile2IxhISRkOjb7xvuFdU8_-f4",
    authDomain: "nursery-1dd33.firebaseapp.com",
    projectId: "nursery-1dd33",
    storageBucket: "nursery-1dd33.firebasestorage.app",
    messagingSenderId: "369597965996",
    appId: "1:369597965996:web:93fe24489b18345b536109",
};

const app = initializeApp(firebaseConfig);

// ✅ ALWAYS use function (not variable)
export const getFirebaseMessaging = async () => {
    if (typeof window === "undefined") return null;

    const supported = await isSupported();
    if (!supported) return null;

    return getMessaging(app);
};