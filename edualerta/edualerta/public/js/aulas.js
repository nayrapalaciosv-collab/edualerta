const STORAGE_KEY = 'edualerta_destacados_v1';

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

  // Renderizar SOLO aulas
  if (document.getElementById('aulas-page')) {
    renderAulas();
  }
});

// Renderizar avisos por aula
function renderAulas() {
  const listEl = document.getElementById('aulas-list');
  const emptyEl = document.getElementById('aulas-empty');
  if (!listEl || !emptyEl) return;
  
  listEl.innerHTML = '<p style="text-align:center; color:#666;">Cargando avisos...</p>';

  // CORREGIDO: Si es Personal, mostrar solo anuncios para grupos específicos
  if (currentUserData.role === 'Personal de la Institución') {
    const url = '/edualerta/edualerta/api/get_notices.php?user_email=' + 
                encodeURIComponent(currentUserData.email) + 
                '&filter=groups_only';

    console.log('URL de aulas (Personal):', url);

    fetch(url)
      .then(response => response.json())
      .then(data => {
        console.log('Respuesta API:', data);
        
        if (data.success) {
          listEl.innerHTML = '';
          
          const notices = data.data || [];
          
          // FILTRAR: Solo anuncios que NO sean "Toda la Institución"
          const filteredNotices = notices.filter(notice => {
            const target = notice.target || '';
            return target !== 'Toda la Institucion' && 
                   target !== 'Toda la Institución' && 
                   target.trim() !== '';
          });
          
          if (filteredNotices.length === 0) {
            emptyEl.textContent = 'No has publicado anuncios para grupos específicos todavía.';
            return;
          }

          filteredNotices.forEach(notice => {
            const title = notice.title || 'Sin título';
            const content = notice.content || notice.text || '';
            const preview = content.length > 100 ? content.substring(0, 100) + '...' : content;
            const target = notice.target || 'Sin destino';

            // ⭐ Verificar si el usuario puede eliminar este anuncio
            const canDelete = currentUserData.role === 'Personal de la Institución' && 
                            (currentUserData.email === notice.created_by || currentUserData.email === notice.author_email);

            const deleteButton = canDelete 
              ? `<i class="fas fa-trash-alt delete-btn" title="Eliminar anuncio"></i>` 
              : '';

            const card = document.createElement('div');
            card.className = 'card';
            card.setAttribute('data-id', notice.id);
            card.innerHTML = `
              ${deleteButton}
              <i class="fas fa-star star ${notice.is_favorite ? 'active' : ''}" title="Marcar como destacado" aria-hidden="true"></i>
              <h3>${escapeHtml(title)}</h3>
              <p>${escapeHtml(preview)}</p>
              <small style="color:#666; margin-top:8px; display:block;">Para: ${escapeHtml(target)}</small>
            `;
            
            // ⭐ Event listener para la estrella
            const starElement = card.querySelector('.star');
            if (starElement) {
              starElement.addEventListener('click', function(e) {
                e.stopPropagation();
                const id = card.getAttribute('data-id');
                if (id) {
                  this.classList.toggle('active');
                  toggleFavoriteAPI(id);
                }
              });
            }

            // ⭐ Event listener para el botón de eliminar
            const deleteBtn = card.querySelector('.delete-btn');
            if (deleteBtn) {
              deleteBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                const id = card.getAttribute('data-id');
                if (id) {
                  deleteNotice(id);
                }
              });
            }
            
            // ⭐ Click en la tarjeta para ver modal
            card.addEventListener('click', function(e) {
              if (!e.target.classList.contains('star') && !e.target.classList.contains('delete-btn')) {
                openModal(notice.id, title, content);
              }
            });
            
            listEl.appendChild(card);
          });

          emptyEl.textContent = '';
        } else {
          listEl.innerHTML = '';
          emptyEl.textContent = data.message || 'Error al cargar los avisos.';
        }
      })
      .catch(error => {
        console.error('Error cargando avisos:', error);
        listEl.innerHTML = '';
        emptyEl.textContent = 'Error al cargar los avisos.';
      });
    
    return;
  }

  // Para estudiantes: filtrar por grado
  if (currentUserData.role !== 'Estudiante' || !currentUserData.grade) {
    listEl.innerHTML = '';
    emptyEl.textContent = 'Esta sección es solo para estudiantes con grado asignado.';
    return;
  }

  const url = '/edualerta/edualerta/api/get_notices.php?user_email=' + 
              encodeURIComponent(currentUserData.email) + 
              '&grade=' + encodeURIComponent(currentUserData.grade) + 
              '&filter=grade';

  console.log('URL de aulas (Estudiante):', url);

  fetch(url)
    .then(response => response.json())
    .then(data => {
      console.log('Respuesta API:', data);
      
      if (data.success) {
        listEl.innerHTML = '';
        
        const notices = data.data || [];
        
        if (notices.length === 0) {
          emptyEl.textContent = 'No hay anuncios para tu grado en este momento.';
          return;
        }

        notices.forEach(notice => {
          const title = notice.title || 'Sin título';
          const content = notice.content || notice.text || '';
          const preview = content.length > 100 ? content.substring(0, 100) + '...' : content;

          const card = document.createElement('div');
          card.className = 'card';
          card.setAttribute('data-id', notice.id);
          card.innerHTML = `
            <i class="fas fa-star star ${notice.is_favorite ? 'active' : ''}" title="Marcar como destacado" aria-hidden="true"></i>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(preview)}</p>
          `;
          
          // ⭐ Event listener para la estrella
          const starElement = card.querySelector('.star');
          if (starElement) {
            starElement.addEventListener('click', function(e) {
              e.stopPropagation();
              const id = card.getAttribute('data-id');
              if (id) {
                this.classList.toggle('active');
                toggleFavoriteAPI(id);
              }
            });
          }
          
          // ⭐ Click en la tarjeta para ver modal
          card.addEventListener('click', function(e) {
            if (!e.target.classList.contains('star')) {
              openModal(notice.id, title, content);
            }
          });
          
          listEl.appendChild(card);
        });

        emptyEl.textContent = '';
      } else {
        listEl.innerHTML = '';
        emptyEl.textContent = data.message || 'Error al cargar los avisos.';
      }
    })
    .catch(error => {
      console.error('Error cargando avisos:', error);
      listEl.innerHTML = '';
      emptyEl.textContent = 'Error al cargar los avisos.';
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

// Toggle favorito en la API
function toggleFavoriteAPI(noticeId) {
  if (!currentUserData.email) {
    alert('Debes iniciar sesión para marcar favoritos');
    return;
  }
  
  fetch('/edualerta/edualerta/api/toggle_favorite.php', {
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
      console.log('Favorito actualizado:', data.action);
    }
  })
  .catch(error => {
    console.error('Error:', error);
  });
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
      renderAulas();
    } else {
      alert('Error: ' + data.message);
    }
  })
  .catch(error => {
    console.error('Error eliminando anuncio:', error);
    alert('Error al conectar con el servidor');
  });
}

function cerrarSesion() {
  localStorage.removeItem('edualerta_user_data');
  window.location.href = 'index.html';
}