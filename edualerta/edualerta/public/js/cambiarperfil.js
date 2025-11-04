// Función para escapar HTML
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function(m){ 
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; 
  });
}

// Datos del usuario actual
let currentUserData = {
  email: '',
  name: '',
  role: '',
  grade: '',
  password: '',
  id: ''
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

  // Cargar datos en formulario de edición de perfil
  if (document.getElementById('edit-name')) {
    loadEditProfileData();
  }
});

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

// Guardar cambios de perfil - CORREGIDO PARA LA API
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

  // Verificar que tenemos el email del usuario
  if (!currentUserData.email) {
    showToast('Error', 'No se pudo identificar al usuario', 'error');
    return;
  }

  // Enviar a la API (corregido para usar POST y user_email)
fetch('../../api/update_profile.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      user_email: currentUserData.email,
      name: name,
      new_email: email,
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
      showToast('Error', data.message || 'No se pudo actualizar el perfil', 'error');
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
  if (!toast) return;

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