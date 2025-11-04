const NOTIFICACIONES_KEY = 'edualerta_notificaciones_enabled';

// Función para escapar HTML
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function(m){ 
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; 
  });
}

// Datos del usuario actual
let currentUserData = {
  id: '',
  email: '',
  name: '',
  role: '',
  grade: '',
  password: ''
};

// Cargar datos del usuario al iniciar
window.addEventListener('load', function() {
  try {
    const userData = localStorage.getItem('edualerta_user_data');
    if (userData) {
      currentUserData = JSON.parse(userData);
    }
  } catch(e) {
    console.warn('Error cargando datos de usuario', e);
  }

  // Cargar configuración de notificaciones
  const enabled = getNotificacionesEnabled();
  updateNotifButtons(enabled);

  // Cargar datos en formulario de edición de perfil si existe
  if (document.getElementById('edit-name')) {
    loadEditProfileData();
  }
});

// Notificaciones
function getNotificacionesEnabled() {
  try {
    const stored = localStorage.getItem(NOTIFICACIONES_KEY);
    if (stored === null) return true;
    return stored === 'true';
  } catch (e) {
    return true;
  }
}

function setNotificaciones(enabled) {
  try {
    localStorage.setItem(NOTIFICACIONES_KEY, enabled.toString());
    updateNotifButtons(enabled);

    const title = enabled ? 'Notificaciones activadas' : 'Notificaciones desactivadas';
    const mensaje = enabled ? 'Recibirás todas las notificaciones de anuncios' : 'No recibirás notificaciones de anuncios';
    showToast(title, mensaje, 'success');
  } catch (e) {
    console.warn('Error guardando preferencia de notificaciones', e);
    showToast('Error', 'No se pudo guardar la preferencia', 'error');
  }
}

function updateNotifButtons(enabled) {
  const btnSi = document.getElementById('btn-notif-si');
  const btnNo = document.getElementById('btn-notif-no');

  if (btnSi && btnNo) {
    if (enabled) {
      btnSi.classList.add('active');
      btnNo.classList.remove('active');
    } else {
      btnNo.classList.add('active');
      btnSi.classList.remove('active');
    }
  }
}

// Términos y condiciones
function toggleTerminos() {
  const fullText = document.getElementById('terminos-full');
  if (fullText) {
    if (fullText.classList.contains('visible')) {
      fullText.classList.remove('visible');
    } else {
      fullText.classList.add('visible');
    }
  }
}

// Cambiar perfil
function loadEditProfileData() {
  const nameInput = document.getElementById('edit-name');
  const emailInput = document.getElementById('edit-email');
  const roleSelect = document.getElementById('edit-role');
  const gradeSelect = document.getElementById('edit-grade');

  if (nameInput) nameInput.value = currentUserData.name || '';
  if (emailInput) emailInput.value = currentUserData.email || '';
  if (roleSelect) roleSelect.value = currentUserData.role || '';
  if (gradeSelect && currentUserData.grade !== 'N/A') {
    gradeSelect.value = currentUserData.grade || '';
  }

  toggleEditGradeField();
}

function toggleEditGradeField() {
  const roleSelect = document.getElementById('edit-role');
  const gradeContainer = document.getElementById('edit-grade-container');

  if (roleSelect && gradeContainer) {
    if (roleSelect.value === 'Estudiante') {
      gradeContainer.style.display = 'block';
    } else {
      gradeContainer.style.display = 'none';
    }
  }
}

// ACTUALIZADO - Conectado con API
function guardarCambiosPerfil() {
  const name = document.getElementById('edit-name').value.trim();
  const email = document.getElementById('edit-email').value.trim();
  const role = document.getElementById('edit-role').value;
  const grade = document.getElementById('edit-grade').value;

  if (!name || !email || !role) {
    showToast('Error', 'Por favor completa todos los campos obligatorios', 'error');
    return;
  }

  if (role === 'Estudiante' && !grade) {
    showToast('Error', 'Por favor selecciona tu grado', 'error');
    return;
  }

  // Enviar a la API
  fetch('/edualerta/edualerta/api/update_profile.php', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      user_id: currentUserData.id,
      name: name,
      email: email,
      role: role,
      grade: role === 'Estudiante' ? grade : null
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      // Actualizar localStorage
      currentUserData.name = name;
      currentUserData.email = email;
      currentUserData.role = role;
      currentUserData.grade = role === 'Estudiante' ? grade : 'N/A';
      
      localStorage.setItem('edualerta_user_data', JSON.stringify(currentUserData));
      
      showToast('¡Perfil actualizado!', 'Tus cambios han sido guardados correctamente', 'success');

      setTimeout(() => {
        window.location.href = 'configuracion.html';
      }, 1500);
    } else {
      showToast('Error', data.message, 'error');
    }
  })
  .catch(error => {
    console.error('Error:', error);
    showToast('Error', 'No se pudo conectar con el servidor', 'error');
  });
}

// Toast de notificación
function showToast(title, message, type = 'success') {
  const toast = document.getElementById('toast-notification');
  if (!toast) {
    // Crear toast si no existe
    const toastHTML = `
      <div class="toast-notification" id="toast-notification">
        <i class="fas fa-check-circle"></i>
        <div>
          <div class="toast-title" id="toast-title">${title}</div>
          <div class="toast-message" id="toast-message">${message}</div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', toastHTML);
    
    const newToast = document.getElementById('toast-notification');
    setTimeout(() => {
      newToast.classList.add('show');
    }, 10);
    
    setTimeout(() => {
      newToast.classList.remove('show');
      setTimeout(() => newToast.remove(), 300);
    }, 3000);
    return;
  }

  const toastTitle = document.getElementById('toast-title');
  const toastMessage = document.getElementById('toast-message');
  const icon = toast.querySelector('i');

  if (toastTitle) toastTitle.textContent = title;
  if (toastMessage) toastMessage.textContent = message;

  toast.className = 'toast-notification show';
  if (type === 'error') {
    toast.classList.add('error');
    if (icon) icon.className = 'fas fa-exclamation-circle';
  } else if (type === 'warning') {
    toast.classList.add('warning');
    if (icon) icon.className = 'fas fa-exclamation-triangle';
  } else {
    if (icon) icon.className = 'fas fa-check-circle';
  }

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Modal de cambio de contraseña DIRECTO (sin email)
function openChangePasswordModal() {
  const modal = document.getElementById('changePasswordModal');
  if (modal) {
    modal.style.display = 'flex';
    
    // Limpiar campos
    document.getElementById('current-password').value = '';
    document.getElementById('new-password').value = '';
    document.getElementById('confirm-password').value = '';
  }
}

function closeChangePasswordModal() {
  const modal = document.getElementById('changePasswordModal');
  if (modal) {
    modal.style.display = 'none';
  }
}

// Guardar nueva contraseña - CONECTADO CON API
function saveNewPassword() {
  const currentPassword = document.getElementById('current-password').value;
  const newPassword = document.getElementById('new-password').value;
  const confirmPassword = document.getElementById('confirm-password').value;
  
  if (!currentPassword || !newPassword || !confirmPassword) {
    showToast('Error', 'Por favor completa todos los campos', 'error');
    return;
  }
  
  if (newPassword !== confirmPassword) {
    showToast('Error', 'Las contraseñas no coinciden', 'error');
    return;
  }
  
  if (newPassword.length < 6) {
    showToast('Error', 'La contraseña debe tener al menos 6 caracteres', 'error');
    return;
  }
  
  // Enviar a la API
  fetch('/edualerta/edualerta/api/change_password.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: currentUserData.email,
      current_password: currentPassword,
      new_password: newPassword
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      showToast('¡Contraseña actualizada!', 'Tu contraseña ha sido cambiada exitosamente', 'success');
      closeChangePasswordModal();
      
      // Actualizar password en localStorage
      currentUserData.password = newPassword;
      localStorage.setItem('edualerta_user_data', JSON.stringify(currentUserData));
    } else {
      showToast('Error', data.message || 'Contraseña actual incorrecta', 'error');
    }
  })
  .catch(error => {
    console.error('Error:', error);
    showToast('Error', 'No se pudo conectar con el servidor', 'error');
  });
}

// Cerrar sesión
function confirmarCerrarSesion() {
  if (confirm('¿Deseas cerrar sesión?')) {
    cerrarSesion();
  }
}

function cerrarSesion() {
  localStorage.removeItem('edualerta_user_data');
  window.location.href = 'index.html';
}