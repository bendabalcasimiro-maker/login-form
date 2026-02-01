import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
import { 
    getFirestore, getDoc, doc, collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, serverTimestamp, orderBy 
} from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";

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

let pacienteSeleccionadoId = "";
let currentUserId = "";
let currentUserName = "";

onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUserId = user.uid;
        const docSnap = await getDoc(doc(db, "usuarios", user.uid));
        if (docSnap.exists()) {
            const userData = docSnap.data();
            currentUserName = userData.firstName;
            document.getElementById('loggedUserFName').innerText = userData.firstName;
            document.getElementById('loggedUserLName').innerText = userData.lastName;
            document.getElementById('loggedUserEmail').innerText = userData.email;
            document.getElementById('loggedUserRole').innerText = userData.rol;

            if (userData.rol === 'paciente' && userData.notifAsignacion) {
                document.getElementById('nombreNuevoMedico').innerText = userData.notifAsignacion;
                document.getElementById('notificacionPaciente').style.display = 'block';
            }
            mostrarPanelPorRol(userData.rol);
        }
    } else { window.location.href = 'index.html'; }
});

// --- ACCIONES GENERALES ---
window.marcarNotificacionLeida = async () => {
    await updateDoc(doc(db, "usuarios", currentUserId), { notifAsignacion: null });
    document.getElementById('notificacionPaciente').style.display = 'none';
};

// --- LÓGICA MÉDICO ---
async function cargarPacientes(soloAsignados = true) {
    const listaUI = document.getElementById('listaPacientesUI');
    listaUI.innerHTML = "<li>Cargando...</li>";
    const q = soloAsignados 
        ? query(collection(db, "usuarios"), where("rol", "==", "paciente"), where("medicoAsignadoId", "==", currentUserId))
        : query(collection(db, "usuarios"), where("rol", "==", "paciente"));
    
    const snap = await getDocs(q);
    listaUI.innerHTML = "";
    snap.forEach(docSnap => {
        const d = docSnap.data();
        const li = document.createElement('li');
        li.className = "paciente-item";
        li.innerHTML = `<span>${d.firstName} ${d.lastName}</span>
                        <button onclick="abrirFicha('${docSnap.id}', '${d.firstName}', ${d.medicoAsignadoId === currentUserId})">Ficha</button>`;
        listaUI.appendChild(li);
    });
}

window.abrirFicha = (id, nombre, yaAsignado) => {
    pacienteSeleccionadoId = id;
    document.getElementById('nombrePacienteNota').innerText = nombre;
    document.getElementById('modalMedico').style.display = 'block';
    const btnA = document.getElementById('btnAsignarme');
    btnA.style.display = yaAsignado ? 'none' : 'inline-block';
    btnA.onclick = async () => {
        await updateDoc(doc(db, "usuarios", id), { medicoAsignadoId: currentUserId, notifAsignacion: "Dr/a. " + currentUserName });
        alert("Asignado"); document.getElementById('modalMedico').style.display = 'none'; cargarPacientes(true);
    };
};

document.getElementById('btnGuardarNota')?.addEventListener('click', async () => {
    const nota = document.getElementById('textoNota').value;
    if (!nota) return;
    await addDoc(collection(db, "usuarios", pacienteSeleccionadoId, "historial"), {
        medico: currentUserName, diagnostico: nota, fecha: serverTimestamp()
    });
    alert("Nota guardada"); document.getElementById('modalMedico').style.display = 'none';
});

// --- LÓGICA ADMIN ---
async function cargarGestionUsuarios() {
    const tabla = document.getElementById('tablaUsuariosUI');
    document.getElementById('usuariosContainer').style.display = 'block';
    const snap = await getDocs(collection(db, "usuarios"));
    tabla.innerHTML = "";
    snap.forEach(docU => {
        const u = docU.data();
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${u.firstName}</td><td>${u.email}</td><td>${u.rol}</td>
                        <td><button class="btn-delete" onclick="eliminarUsuario('${docU.id}')">Eliminar</button></td>`;
        tabla.appendChild(tr);
    });
}

window.eliminarUsuario = async (id) => {
    if (confirm("¿Eliminar usuario?")) {
        await deleteDoc(doc(db, "usuarios", id));
        cargarGestionUsuarios();
    }
};

async function cargarAsignacionesAdmin() {
    const tabla = document.getElementById('tablaAsignacionesUI');
    document.getElementById('asignacionesContainer').style.display = 'block';
    const medsSnap = await getDocs(query(collection(db, "usuarios"), where("rol", "==", "medico")));
    let medsOpt = medsSnap.docs.map(m => `<option value="${m.id}">${m.data().firstName}</option>`).join("");

    const pacSnap = await getDocs(query(collection(db, "usuarios"), where("rol", "==", "paciente")));
    tabla.innerHTML = "";
    pacSnap.forEach(docP => {
        const p = docP.data();
        tabla.innerHTML += `<tr><td>${p.firstName}</td><td>${p.medicoAsignadoId ? 'Sí' : 'No'}</td>
            <td><select id="sel-${docP.id}"><option value="">Elegir...</option>${medsOpt}</select>
            <button onclick="asignarAdmin('${docP.id}')">OK</button></td></tr>`;
    });
}

window.asignarAdmin = async (pid) => {
    const mid = document.getElementById(`sel-${pid}`).value;
    if(!mid) return;
    await updateDoc(doc(db, "usuarios", pid), { medicoAsignadoId: mid });
    alert("Asignado");
};

// --- CONTROL DE PANELES ---
function mostrarPanelPorRol(rol) {
    document.querySelectorAll('.role-section').forEach(s => s.style.display = 'none');
    document.getElementById(`content-${rol}`).style.display = 'block';
    if (rol === 'medico') {
        document.getElementById('btnMisPacientes').onclick = () => cargarPacientes(true);
        document.getElementById('btnTodosPacientes').onclick = () => cargarPacientes(false);
        cargarPacientes(true);
    }
    if (rol === 'paciente') {
        document.getElementById('btnVerMiHistorial').onclick = async () => {
            const histUI = document.getElementById('listaMisNotasUI');
            document.getElementById('miHistorialContainer').style.display = 'block';
            const s = await getDocs(query(collection(db, "usuarios", currentUserId, "historial"), orderBy("fecha", "desc")));
            histUI.innerHTML = s.empty ? "Sin notas" : "";
            s.forEach(d => {
                histUI.innerHTML += `<div class="card-nota"><b>Dr. ${d.data().medico}:</b> ${d.data().diagnostico}</div>`;
            });
        };
    }
    if (rol === 'admin') {
        document.getElementById('btnGestionUsuarios').onclick = cargarGestionUsuarios;
        document.getElementById('btnVerAsignaciones').onclick = cargarAsignacionesAdmin;
    }
}

document.getElementById('logout')?.addEventListener('click', () => signOut(auth).then(() => window.location.href = 'index.html'));