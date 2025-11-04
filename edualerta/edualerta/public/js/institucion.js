const API_URL = '/edualerta/edualerta/api/';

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
  grade: ''
};

// Cargar datos del usuario al iniciar
window.addEventListener('load', function() {
  try {
    const userData = localStorage.getItem('edualerta_user_data');
    if (userData) {
      const parsed = JSON.parse(userData);
      currentUserData = {
        id: parsed.id || parsed.user?.id || '',
        email: parsed.email || parsed.user?.email || '',
        name: parsed.name || parsed.user?.name || '',
        role: parsed.role || parsed.user?.role || '',
        grade: parsed.grade || parsed.user?.grade || ''
      };
      console.log('Usuario cargado:', currentUserData);
    }
  } catch(e) {
    console.warn('Error cargando datos de usuario', e);
  }

  loadInstitutionalNotices();
});

// Cargar avisos institucionales (target = "Toda la Institucion")
function loadInstitutionalNotices() {
  const container = document.getElementById('institucion-list');
  const emptyEl = document.getElementById('institucion-empty');
  
  if (!container) return;
  
  container.innerHTML = '<p style="text-align:center; color:#666;">Cargando avisos...</p>';

  if (!currentUserData.email) {
    container.innerHTML = '';
    if (emptyEl) emptyEl.textContent = 'Error: Usuario no identificado. Por favor inicia sesión nuevamente.';
    return;
  }

  // Construir URL con parámetros correctos
  const url = API_URL + 'get_notices.php?user_email=' + 
              encodeURIComponent(currentUserData.email) + 
              '&filter=institution';

  console.log('URL institución:', url);

  fetch(url)
    .then(response => response.json())
    .then(data => {
      console.log('Respuesta API institución:', data);
      
      if (data.success) {
        container.innerHTML = '';
        
        const notices = data.data || [];

        if (notices.length === 0) {
          if (emptyEl) emptyEl.textContent = 'No hay anuncios institucionales en este momento.';
          return;
        }

        notices.forEach(notice => {
          const title = notice.title || notice.content?.substring(0, 50) || 'Sin título';
          const text = notice.content || notice.text || '';
          
          // ⭐ Verificar si el usuario puede eliminar este anuncio
          const canDelete = currentUserData.role === 'Personal de la Institución' && 
                          (currentUserData.email === notice.created_by || currentUserData.email === notice.author_email);

          const deleteButton = canDelete 
            ? `<i class="fas fa-trash-alt delete-btn" title="Eliminar anuncio" onclick="deleteNotice(${notice.id})"></i>` 
            : '';
          
          const card = document.createElement('div');
          card.className = 'card';
          card.setAttribute('data-id', notice.id);
          card.setAttribute('data-title', title);
          card.setAttribute('data-content', text);
          
          card.innerHTML = `
            ${deleteButton}
            <i class="fas fa-star star ${notice.is_favorite ? 'active' : ''}" title="Marcar como destacado" aria-hidden="true"></i>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(text)}</p>
          `;
          
          // ⭐ Click en la tarjeta para ver modal
          card.addEventListener('click', function(e) {
            if (!e.target.classList.contains('star') && !e.target.classList.contains('delete-btn')) {
              openModal(notice.id, title, text);
            }
          });
          
          container.appendChild(card);
        });

        if (emptyEl) emptyEl.textContent = '';
      } else {
        container.innerHTML = '';
        if (emptyEl) emptyEl.textContent = data.message || 'Error al cargar los avisos.';
      }
    })
    .catch(error => {
      console.error('Error cargando avisos:', error);
      container.innerHTML = '';
      if (emptyEl) emptyEl.textContent = 'Error al cargar los avisos institucionales.';
    });
}

// ⭐ FUNCIÓN PARA ABRIR MODAL
function openModal(id, title, content) {
  const modal = document.getElementById('notice-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalContent = document.getElementById('modal-content');
  
  if (modal && modalTitle && modalContent) {
    modalTitle.textContent = title;
    modalContent.textContent = content;
    modal.style.display = 'flex';
  }
}

// ⭐ FUNCIÓN PARA CERRAR MODAL
function closeModal() {
  const modal = document.getElementById('notice-modal');
  if (modal) {
    modal.style.display = 'none';
  }
}

// ⭐ FUNCIÓN PARA ELIMINAR ANUNCIO
function deleteNotice(noticeId) {
  if (!confirm('¿Estás seguro de que quieres eliminar este anuncio? Esta acción no se puede deshacer.')) {
    return;
  }
  
  fetch('/edualerta/edualerta/api/delete_announcement.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      announcement_id: noticeId,
      user_email: currentUserData.email
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      alert('Anuncio eliminado correctamente');
      // Recargar los avisos
      loadInstitutionalNotices();
    } else {
      alert('Error: ' + data.message);
    }
  })
  .catch(error => {
    console.error('Error eliminando anuncio:', error);
    alert('Error al conectar con el servidor');
  });
}

// Sistema de destacados (estrellas) - CONECTADO CON API
document.addEventListener('click', function(e){
  if (e.target && e.target.classList && e.target.classList.contains('star')) {
    const starEl = e.target;
    const cardEl = starEl.closest('.card');
    if (!cardEl) return;
    const id = cardEl.getAttribute('data-id');
    if (!id) return;
    
    starEl.classList.toggle('active');
    toggleFavoriteAPI(id);
  }
});

// Toggle favorito en la API
function toggleFavoriteAPI(noticeId) {
  if (!currentUserData.email) {
    alert('Debes iniciar sesión para marcar favoritos');
    return;
  }
  
  fetch(API_URL + 'toggle_favorite.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      user_email: currentUserData.email,
      announcement_id: noticeId
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      console.log('Favorito actualizado');
    }
  })
  .catch(error => {
    console.error('Error:', error);
  });
}

// Control del sidebar
function toggleMenu() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    sidebar.classList.toggle('active');
  }
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    sidebar.classList.remove('active');
  }
}

function cerrarSesion() {
  localStorage.removeItem('edualerta_user_data');
  window.location.href = 'index.html';
}