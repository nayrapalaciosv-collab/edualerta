// Cargar datos del usuario y avisos al cargar la página
window.addEventListener('load', function() {
  const userData = localStorage.getItem('edualerta_user_data');
  
  if (!userData) {
    window.location.href = 'index.html';
    return;
  }
  
  try {
    const user = JSON.parse(userData);
    
    // Mostrar/ocultar opción de agregar aviso según el rol
    const addItem = document.getElementById('addNoticeItem');
    if (addItem) {
      addItem.style.display = (user.role === 'Personal de la Institución') ? 'flex' : 'none';
    }
    
    // Cargar avisos desde la API
    loadNoticesFromAPI();
    
  } catch(e) {
    console.error('Error cargando datos de usuario:', e);
    window.location.href = 'index.html';
  }
});

// Cargar avisos desde la API - RUTA CORREGIDA
function loadNoticesFromAPI() {
  const userData = JSON.parse(localStorage.getItem('edualerta_user_data') || '{}');
  
  // RUTA CORREGIDA
  fetch('/edualerta/edualerta/api/get_notices.php?user_email=' + encodeURIComponent(userData.email || ''))
    .then(response => response.json())
    .then(data => {
      console.log('Respuesta API home:', data);
      
      if (data.success) {
        const container = document.getElementById('notices-container');
        if (!container) return;
        
        container.innerHTML = '';
        
        // CORREGIDO: Acceder a data.data en lugar de solo data
        const notices = data.data || [];
        
        if (notices.length > 0) {
          notices.forEach(notice => {
            createNoticeCardFromAPI(notice);
          });
        } else {
          container.innerHTML = '<p style="text-align:center; color:#666; margin-top:40px;">No hay avisos disponibles en este momento.</p>';
        }
        
        loadFavoritesFromAPI();
      } else {
        const container = document.getElementById('notices-container');
        if (container) {
          container.innerHTML = '<p style="text-align:center; color:#666; margin-top:40px;">No hay avisos disponibles.</p>';
        }
      }
    })
    .catch(error => {
      console.error('Error cargando avisos:', error);
      const container = document.getElementById('notices-container');
      if (container) {
        container.innerHTML = '<p style="text-align:center; color:#e74c3c; margin-top:40px;">Error al cargar los avisos. Intenta recargar la página.</p>';
      }
    });
}

// Crear tarjeta desde datos de API
function createNoticeCardFromAPI(notice) {
  const container = document.getElementById('notices-container');
  if (!container) return;
  
  const userData = JSON.parse(localStorage.getItem('edualerta_user_data') || '{}');
  
  const card = document.createElement('div');
  card.className = 'card';
  card.setAttribute('data-id', notice.id);
  card.setAttribute('data-target', notice.target || 'Toda la Institucion');
  
  // ⭐ CORREGIDO: Usar title para el título y content para el contenido completo
  const title = notice.title || 'Sin título';
  const content = notice.content || notice.text || '';
  
  // Crear preview corto del contenido (máximo 100 caracteres)
  const preview = content.length > 100 ? content.substring(0, 100) + '...' : content;
  
  // ⭐ Mostrar botón de eliminar solo si es Personal y es su propio anuncio
  const canDelete = userData.role === 'Personal de la Institución' && 
                    (userData.email === notice.author_email);
  
  const deleteButton = canDelete 
    ? `<i class="fas fa-trash-alt delete-btn" title="Eliminar anuncio" onclick="event.stopPropagation(); deleteNotice(${notice.id})"></i>` 
    : '';
  
  card.innerHTML = `
    ${deleteButton}
    <i class="fas fa-star star" title="Marcar como destacado" aria-hidden="true"></i>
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
        // Toggle visual inmediato
        this.classList.toggle('active');
        // Guardar en API
        toggleFavoriteAPI(id);
      }
    });
  }
  
  // ⭐ Click en la tarjeta para ver modal con contenido completo
  card.addEventListener('click', function(e) {
    // Verificar que no se hizo clic en la estrella o botón de eliminar
    if (!e.target.classList.contains('star') && !e.target.classList.contains('delete-btn')) {
      openModal(notice.id, title, content);
    }
  });
  
  container.appendChild(card);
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

// Cargar favoritos desde la API - RUTA CORREGIDA
function loadFavoritesFromAPI() {
  const userData = JSON.parse(localStorage.getItem('edualerta_user_data') || '{}');
  
  if (!userData.email) return;
  
  // RUTA CORREGIDA
  fetch('/edualerta/edualerta/api/get_favorites.php?user_email=' + encodeURIComponent(userData.email))
    .then(response => response.json())
    .then(data => {
      console.log('Favoritos cargados:', data);
      if (data.success) {
        // CORREGIDO: Acceder a data.data.favorites
        const favorites = data.data?.favorites || [];
        const favoriteIds = favorites.map(f => f.id.toString());
        
        // Aplicar clase active a las estrellas de favoritos
        document.querySelectorAll('.card[data-id]').forEach(card => {
          const id = card.getAttribute('data-id');
          const star = card.querySelector('.star');
          if (star && favoriteIds.includes(id)) {
            star.classList.add('active');
          }
        });
      }
    })
    .catch(error => {
      console.error('Error cargando favoritos:', error);
    });
}

// Toggle favorito en la API - RUTA CORREGIDA
function toggleFavoriteAPI(noticeId) {
  const userData = JSON.parse(localStorage.getItem('edualerta_user_data') || '{}');
  
  if (!userData.email) {
    alert('Debes iniciar sesión para marcar favoritos');
    return;
  }
  
  // RUTA CORREGIDA
  fetch('/edualerta/edualerta/api/toggle_favorite.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      user_email: userData.email,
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

// BÚSQUEDA EN BASE DE DATOS - NUEVA FUNCIONALIDAD
let searchTimeout;

function handleSearch() {
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  
  if (!searchInput || !searchResults) return;
  
  const query = searchInput.value.trim();
  
  // Limpiar timeout anterior
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
  
  if (query.length === 0) {
    searchResults.style.display = 'none';
    searchResults.innerHTML = '';
    return;
  }
  
  if (query.length < 2) {
    searchResults.style.display = 'block';
    searchResults.innerHTML = '<div class="search-no-results">Escribe al menos 2 caracteres...</div>';
    return;
  }
  
  // Mostrar "Buscando..."
  searchResults.style.display = 'block';
  searchResults.innerHTML = '<div class="search-no-results">Buscando...</div>';
  
  // Esperar 500ms antes de buscar (para no hacer muchas peticiones)
  searchTimeout = setTimeout(() => {
    performSearch(query);
  }, 500);
}

function performSearch(query) {
  const userData = JSON.parse(localStorage.getItem('edualerta_user_data') || '{}');
  const searchResults = document.getElementById('searchResults');
  
  if (!userData.email) {
    searchResults.innerHTML = '<div class="search-no-results">Error: Usuario no identificado</div>';
    return;
  }
  
  fetch('/edualerta/edualerta/api/search.php?q=' + encodeURIComponent(query) + '&user_email=' + encodeURIComponent(userData.email))
    .then(response => response.json())
    .then(data => {
      console.log('Resultados de búsqueda:', data);
      
      if (data.success) {
        const results = data.data || [];
        
        if (results.length === 0) {
          searchResults.innerHTML = '<div class="search-no-results">No se encontraron resultados para "' + escapeHtml(query) + '"</div>';
          return;
        }
        
        searchResults.innerHTML = results.map(result => {
          const title = result.title || 'Sin título';
          const preview = result.content?.substring(0, 100) || '';
          const target = result.target || 'Toda la Institución';
          
          return `
            <div class="search-result-item" data-id="${result.id}">
              <div class="search-result-title">${escapeHtml(title)}</div>
              <div class="search-result-type">Para: ${escapeHtml(target)}</div>
              <div class="search-result-text">${escapeHtml(preview)}...</div>
            </div>
          `;
        }).join('');
        
        // Agregar event listeners a los resultados
        document.querySelectorAll('.search-result-item').forEach(item => {
          item.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            scrollToNotice(id);
            searchResults.style.display = 'none';
            document.getElementById('searchInput').value = '';
          });
        });
        
      } else {
        searchResults.innerHTML = '<div class="search-no-results">Error en la búsqueda</div>';
      }
    })
    .catch(error => {
      console.error('Error en búsqueda:', error);
      searchResults.innerHTML = '<div class="search-no-results">Error de conexión</div>';
    });
}

function scrollToNotice(noticeId) {
  const card = document.querySelector(`.card[data-id="${noticeId}"]`);
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.style.backgroundColor = '#fffacd';
    setTimeout(() => {
      card.style.backgroundColor = '';
    }, 2000);
  }
}

// ⭐ FUNCIÓN PARA ELIMINAR ANUNCIO
function deleteNotice(noticeId) {
  if (!confirm('¿Estás seguro de que quieres eliminar este anuncio? Esta acción no se puede deshacer.')) {
    return;
  }
  
  const userData = JSON.parse(localStorage.getItem('edualerta_user_data') || '{}');
  
  fetch('/edualerta/edualerta/api/delete_announcement.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      announcement_id: noticeId,
      user_email: userData.email
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      alert('Anuncio eliminado correctamente');
      // Recargar los avisos
      loadNoticesFromAPI();
    } else {
      alert('Error: ' + data.message);
    }
  })
  .catch(error => {
    console.error('Error eliminando anuncio:', error);
    alert('Error al conectar con el servidor');
  });
}

// Función para escapar HTML
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function(m){ 
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; 
  });
}
