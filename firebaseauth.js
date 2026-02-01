import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, setDoc, doc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDowXoHUibmIrjG6KAtSOt7tP0-Ac2Q_g0",
  authDomain: "login-form-73409.firebaseapp.com",
  projectId: "login-form-73409",
  storageBucket: "login-form-73409.firebasestorage.app",
  messagingSenderId: "833116234142",
  appId: "1:833116234142:web:1df971c6142710aa39368f"
};

// Inicialización única
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Función de mensajes (puedes mejorar el CSS aquí)
function showMessage(message, divId) {
    const messageDiv = document.getElementById(divId);
    messageDiv.style.display = "block";
    messageDiv.innerHTML = message;
    messageDiv.style.opacity = 1;
    setTimeout(() => { messageDiv.style.opacity = 0; }, 5000);
}

// --- REGISTRO DE USUARIOS ---
const signUp = document.getElementById('submitSignUp');
signUp?.addEventListener('click', async (event) => {
    event.preventDefault();
    
    const email = document.getElementById('rEmail').value;
    const password = document.getElementById('rPassword').value;
    const firstName = document.getElementById('fName').value;
    const lastName = document.getElementById('lName').value;

    // ESTA ES LA LÍNEA QUE FALTA O ESTÁ MAL ESCRITA:
    const role = document.getElementById('userRole').value; 

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        await setDoc(doc(db, "usuarios", user.uid), {
            firstName: firstName,
            lastName: lastName,
            email: email,
            rol: role, // Ahora 'role' ya existe y tiene el valor del select
            createdAt: serverTimestamp()
        });

        showMessage('¡Cuenta creada con éxito!', 'signUpMessage');
        setTimeout(() => { window.location.href = 'index.html'; }, 1500);

    // ... dentro del catch del signUp ...
        } catch (error) {
            console.error("Error completo:", error); // Esto te dirá el objeto entero
            const errorCode = error.code || "Error desconocido"; 
    
        if (errorCode === 'auth/email-already-in-use') {
            showMessage('Este correo ya está registrado.', 'signUpMessage');
    }   else if (errorCode === 'auth/weak-password') {
            showMessage('La contraseña es muy débil.', 'signUpMessage');
    }   else {
        // Aquí verás el código real si no es uno de los anteriores
            showMessage('Error: ' + errorCode, 'signUpMessage');
    }
}
});

// --- LOGIN ---
const signIn = document.getElementById('submitSignIn');
signIn?.addEventListener('click', async (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Firebase ya gestiona la sesión, pero guardamos el ID si lo necesitas para otras lógicas
        localStorage.setItem('loggedInUserId', user.uid);
        
        showMessage('Ingreso exitoso', 'signInMessage');
        window.location.href = 'homepage.html';
    } catch (error) {
        console.error("Error en login:", error.code);
        showMessage('Credenciales incorrectas o cuenta inexistente.', 'signInMessage');
    }
});