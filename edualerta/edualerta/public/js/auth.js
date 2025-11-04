/* ============================================
   AUTENTICACIÓN - EDUALERTA
   ============================================ */

// === CONSTANTES ===
const USER_STORAGE_KEY = 'edualerta_user_v1';

// === UTILIDADES ===
/**
 * Mostrar mensaje temporal
 */
function mostrarMensaje(texto, tipo = 'success') {
    const mensajeEl = document.getElementById('mensaje');
    if (!mensajeEl) return;
    
    mensajeEl.textContent = texto;
    mensajeEl.className = `mensaje ${tipo}`;
    mensajeEl.style.display = 'block';
    
    setTimeout(() => {
        mensajeEl.style.display = 'none';
    }, 4000);
}

/**
 * Validar email
 */
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

/**
 * Guardar usuario en almacenamiento
 */
function guardarUsuario(userData) {
    try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
        return true;
    } catch (e) {
        console.error('Error al guardar usuario:', e);
        return false;
    }
}

/**
 * Obtener usuario almacenado
 */
function obtenerUsuario() {
    try {
        const raw = localStorage.getItem(USER_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        console.error('Error al obtener usuario:', e);
        return null;
    }
}

/**
 * Verificar si hay sesión activa
 */
function verificarSesion() {
    const user = obtenerUsuario();
    if (user) {
        // Si hay sesión, redirigir al dashboard
        window.location.href = 'dashboard.html';
    }
}

// === LOGIN ===
/**
 * Manejar formulario de login
 */
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email')?.value.trim();
    const password = document.getElementById('password')?.value.trim();
    
    // Validaciones básicas
    if (!email || !password) {
        mostrarMensaje('Por favor completa todos los campos', 'error');
        return;
    }
    
    if (!validarEmail(email)) {
        mostrarMensaje('Por favor ingresa un email válido', 'error');
        return;
    }
    
    // Simulación de login exitoso
    const userData = {
        email: email,
        nombre: 'Usuario Demo',
        rol: 'estudiante',
        loginTime: new Date().toISOString()
    };
    
    if (guardarUsuario(userData)) {
        mostrarMensaje('Inicio de sesión exitoso', 'success');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        mostrarMensaje('Error al iniciar sesión', 'error');
    }
}

// === REGISTRO ===
/**
 * Manejar formulario de registro
 */
function handleRegistro(e) {
    e.preventDefault();
    
    const nombre = document.getElementById('nombre')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const rol = document.getElementById('rol')?.value;
    const institucion = document.getElementById('institucion')?.value.trim();
    const password = document.getElementById('password')?.value;
    const confirmPassword = document.getElementById('confirmPassword')?.value;
    const terminos = document.getElementById('terminos')?.checked;
    
    // Validaciones
    if (!nombre || !email || !rol || !institucion || !password || !confirmPassword) {
        mostrarMensaje('Por favor completa todos los campos', 'error');
        return;
    }
    
    if (!validarEmail(email)) {
        mostrarMensaje('Por favor ingresa un email válido', 'error');
        return;
    }
    
    if (password.length < 6) {
        mostrarMensaje('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        mostrarMensaje('Las contraseñas no coinciden', 'error');
        return;
    }
    
    if (!terminos) {
        mostrarMensaje('Debes aceptar los términos y condiciones', 'error');
        return;
    }
    
    // Crear usuario
    const userData = {
        nombre: nombre,
        email: email,
        rol: rol,
        institucion: institucion,
        registroTime: new Date().toISOString()
    };
    
    if (guardarUsuario(userData)) {
        mostrarMensaje('Registro exitoso. Redirigiendo...', 'success');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    } else {
        mostrarMensaje('Error al crear la cuenta', 'error');
    }
}

// === CERRAR SESIÓN ===
/**
 * Cerrar sesión del usuario
 */
function cerrarSesion() {
    try {
        localStorage.removeItem(USER_STORAGE_KEY);
        window.location.href = 'index.html';
    } catch (e) {
        console.error('Error al cerrar sesión:', e);
    }
}

// === INICIALIZACIÓN ===
document.addEventListener('DOMContentLoaded', function() {
    // Verificar en qué página estamos
    const currentPage = window.location.pathname.split('/').pop();
    
    // En páginas de auth, verificar si ya hay sesión
    if (currentPage === 'login.html' || currentPage === 'registro.html') {
        verificarSesion();
    }
    
    // Agregar event listeners a formularios
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    const registroForm = document.getElementById('registroForm');
    if (registroForm) {
        registroForm.addEventListener('submit', handleRegistro);
    }
});

// === EXPONER FUNCIONES GLOBALES ===
window.cerrarSesion = cerrarSesion;
window.obtenerUsuario = obtenerUsuario;