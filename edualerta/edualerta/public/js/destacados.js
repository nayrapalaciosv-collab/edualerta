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

  renderDestacados();
});

// Renderizar destacados - CONECTADO CON API
function renderDestacados(){
  const listEl = document.getElementById('destacados-list');
  const emptyEl = document.getElementById('destacados-empty');
  if (!listEl || !emptyEl) return;
  
  listEl.innerHTML = '<p style="text-align:center; color:#666;">Cargando favoritos...</p>';

  if (!currentUserData.email) {
    listEl.innerHTML = '';
    emptyEl.textContent = 'Debes iniciar sesión para ver tus favoritos.';
    return;
  }

  // CORREGIDO: Usar user_email en lugar de user_id
  const url = '/edualerta/edualerta/api/get_favorites.php?user_email=' + encodeURIComponent(currentUserData.email);
  
  console.log('URL destacados:', url);

  // Cargar favoritos desde la API
  fetch(url)
    .then(response => response.json())
    .then(data => {
      console.log('Respuesta API destacados:', data);
      
      if (data.success) {
        listEl.innerHTML = '';
        
        // CORREGIDO: Acceder a data.data.favorites en lugar de data.favorites
        const favorites = data.data?.favorites || [];
        
        if (favorites.length === 0) {
          emptyEl.textContent = 'No tienes elementos destacados todavía.';
          return;
        } else {
          emptyEl.textContent = '';
        }
        
        favorites.forEach(notice => {
          const title = notice.title || notice.content?.substring(0, 50) || 'Sin título';
          const text = notice.content || notice.text || '';
          
          const card = document.createElement('div');
          card.className = 'card';
          card.setAttribute('data-id', notice.id);
          card.innerHTML = `
            <i class="fas fa-star star active" title="Quitar de destacados" aria-hidden="true"></i>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(text)}</p>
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
                // Re-renderizar después de un momento
                setTimeout(() => {
                  renderDestacados();
                }, 500);
              }
            });
          }
          
          // ⭐ Click en la tarjeta para ver modal
          card.addEventListener('click', function(e) {
            // Verificar que no se hizo clic en la estrella
            if (!e.target.classList.contains('star')) {
              openModal(notice.id, title, text);
            }
          });
          
          listEl.appendChild(card);
        });
      } else {
        listEl.innerHTML = '';
        emptyEl.textContent = 'No tienes elementos destacados todavía.';
      }
    })
    .catch(error => {
      console.error('Error cargando favoritos:', error);
      listEl.innerHTML = '';
      emptyEl.textContent = 'Error al cargar los favoritos.';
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

function cerrarSesion() {
  localStorage.removeItem('edualerta_user_data');
  window.location.href = 'index.html';
}