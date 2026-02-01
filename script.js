import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { 
    getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, 
    GoogleAuthProvider, FacebookAuthProvider, signInWithPopup 
} from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDowXoHUibmIrjG6KAtSOt7tP0-Ac2Q_g0",
    authDomain: "login-form-73409.firebaseapp.com",
    projectId: "login-form-73409",
    storageBucket: "login-form-73409.appspot.com",
    messagingSenderId: "833116234142",
    appId: "1:833116234142:web:1df971c6142710aa39368f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- REGISTRO ---
const btnR = document.getElementById('submitRegister');
if(btnR) {
    btnR.addEventListener('click', async (e) => {
        e.preventDefault();
        const email = document.getElementById('rEmail').value;
        const pass = document.getElementById('rPassword').value;
        const fname = document.getElementById('rFirstName').value;
        const lname = document.getElementById('rLastName').value;
        const rol = document.getElementById('rRole').value;

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
            await setDoc(doc(db, "usuarios", userCredential.user.uid), {
                firstName: fname, lastName: lname, email: email, rol: rol, medicoAsignadoId: ""
            });
            window.location.href = "homepage.html";
        } catch (err) { alert(err.message); }
    });
}

// --- LOGIN ---
const btnL = document.getElementById('submitLogin');
if(btnL) {
    btnL.addEventListener('click', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const pass = document.getElementById('loginPassword').value;
        signInWithEmailAndPassword(auth, email, pass)
            .then(() => window.location.href = "homepage.html")
            .catch(err => alert("Error: " + err.message));
    });
}

// --- GOOGLE ---
const btnG = document.getElementById('googleLoginBtn');
if(btnG) {
    btnG.addEventListener('click', async () => {
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            await verificarUsuarioSocial(result.user);
        } catch (err) { console.error(err); }
    });
}

// --- FACEBOOK ---
const btnF = document.getElementById('facebookLoginBtn');
if(btnF) {
    btnF.addEventListener('click', async () => {
        const provider = new FacebookAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            await verificarUsuarioSocial(result.user);
        } catch (err) { alert("Configura Facebook en Firebase Console."); }
    });
}

async function verificarUsuarioSocial(user) {
    const docRef = doc(db, "usuarios", user.uid);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
        const nombres = user.displayName ? user.displayName.split(" ") : ["Usuario", ""];
        await setDoc(docRef, {
            firstName: nombres[0],
            lastName: nombres.slice(1).join(" ") || "Social",
            email: user.email,
            rol: "paciente",
            medicoAsignadoId: ""
        });
    }
    window.location.href = "homepage.html";
}