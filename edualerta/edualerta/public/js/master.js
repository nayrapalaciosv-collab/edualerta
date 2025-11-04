// Verificar sesión al cargar
window.addEventListener('load', function() {
  const userData = localStorage.getItem('edualerta_user_data');
  
  if (!userData) {
    window.location.href = 'index.html';
    return;
  }
  
  try {
    const user = JSON.parse(userData);
    
    // Mostrar nombre del usuario en el sidebar
    const userNameElement = document.getElementById('user-name');
    if (userNameElement) {
      userNameElement.textContent = user.name;
    }
    
    // Mostrar rol del usuario
    const userRoleElement = document.getElementById('user-role');
    if (userRoleElement) {
      userRoleElement.textContent = user.role;
    }
    
  } catch(e) {
    console.error('Error cargando datos de usuario:', e);
    window.location.href = 'index.html';
  }
});

// Navegación del sidebar
function navigateTo(page) {
  window.location.href = page + '.html';
}

// Cerrar sesión
function cerrarSesion() {
  if (confirm('¿Deseas cerrar sesión?')) {
    const token = localStorage.getItem('edualerta_token');
    
    // Llamar a la API de logout si existe
    if (token) {
      fetch('../api/logout.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        }
      })
      .then(() => {
        // Limpiar localStorage
        localStorage.removeItem('edualerta_user_data');
        localStorage.removeItem('edualerta_token');
        window.location.href = 'index.html';
      })
      .catch(() => {
        // Si falla, igual cerrar sesión localmente
        localStorage.removeItem('edualerta_user_data');
        localStorage.removeItem('edualerta_token');
        window.location.href = 'index.html';
      });
    } else {
      localStorage.removeItem('edualerta_user_data');
      localStorage.removeItem('edualerta_token');
      window.location.href = 'index.html';
    }
  }
}

// Toggle del menú móvil
function toggleMobileMenu() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    sidebar.classList.toggle('active');
  }
}

// Marcar página activa en el sidebar
function markActivePage() {
  const currentPage = window.location.pathname.split('/').pop().replace('.html', '');
  const menuItems = document.querySelectorAll('.menu-item');
  
  menuItems.forEach(item => {
    const page = item.getAttribute('onclick')?.match(/navigateTo\('(.+)'\)/)?.[1];
    if (page === currentPage) {
      item.classList.add('active');
    }
  });
}

// Ejecutar al cargar
window.addEventListener('DOMContentLoaded', markActivePage);