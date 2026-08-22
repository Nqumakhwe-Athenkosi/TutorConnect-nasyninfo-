import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp,
    query,
    where,
    getDocs,
    updateDoc,
    doc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";


const firebaseConfig = {
    apiKey: "AIzaSyApt8tYbAEFLjX3CYVSDm6yEAUkWLaGdVI",
    authDomain: "tutorflow-e7f8d.firebaseapp.com",
    projectId: "tutorflow-e7f8d",
    storageBucket: "tutorflow-e7f8d.firebasestorage.app",
    messagingSenderId: "737482628185",
    appId: "1:737482628185:web:8295161c52e05495e5a548"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);


// Firestore
const db = getFirestore(app);


// Authentication
const auth = getAuth(app);


console.log("✅ Firebase connected");
console.log("✅ Firebase Authentication initialized");


export {
    app,
    db,
    auth,

    collection,
    addDoc,
    serverTimestamp,
    query,
    where,
    getDocs,
    updateDoc,
    doc,
    deleteDoc
};