// Función para escapar HTML
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function(m){ 
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; 
  });
}

// Cargar datos del usuario al iniciar
window.addEventListener('load', function() {
  try {
    const userData = localStorage.getItem('edualerta_user_data');
    if (userData) {
      const currentUserData = JSON.parse(userData);
      updateProfileInfo(currentUserData);
    } else {
      window.location.href = 'index.html';
    }
  } catch(e) {
    console.warn('Error cargando datos de usuario', e);
    window.location.href = 'index.html';
  }
});

// Actualizar información del perfil
function updateProfileInfo(userData) {
  const profileInfo = document.getElementById('profile-info');
  if (profileInfo && userData) {
    profileInfo.innerHTML = `
      Información personal:<br>
      ${escapeHtml(userData.email)}<br>
      ${escapeHtml(userData.name)}<br>
      ${escapeHtml(userData.role)}<br>
      ${userData.grade !== 'N/A' ? 'Grado: ' + escapeHtml(userData.grade) : ''}
    `;
  }
}

function cerrarSesion() {
  localStorage.removeItem('edualerta_user_data');
  window.location.href = 'index.html';
}