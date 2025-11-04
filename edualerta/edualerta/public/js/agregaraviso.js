// Datos del usuario actual
let currentUserData = {
  id: '',
  email: '',
  name: '',
  role: '',
  grade: ''
};

// Variable para el destino seleccionado
let selectedTarget = '';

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

  setupEventListeners();
});

// Configurar event listeners
function setupEventListeners() {
  // ⭐ Input de título - actualizar preview
  const titleInput = document.getElementById('anuncio-title');
  const previewTitle = document.getElementById('previewTitle');
  
  if (titleInput && previewTitle) {
    titleInput.addEventListener('input', function() {
      previewTitle.textContent = this.value || 'Título del anuncio...';
    });
  }
  
  // Textarea - actualizar preview
  const textarea = document.getElementById('anuncio-text');
  const previewText = document.getElementById('previewText');
  
  if (textarea && previewText) {
    textarea.addEventListener('input', function() {
      previewText.textContent = this.value || 'Contenido del anuncio...';
    });
  }

  // Selector de destinatario
  const targetSelector = document.getElementById('target-selector');
  const targetMenu = document.getElementById('target-menu');
  
  if (targetSelector && targetMenu) {
    targetSelector.addEventListener('click', function(e) {
      e.stopPropagation();
      const isOpen = targetMenu.style.display === 'block';
      targetMenu.style.display = isOpen ? 'none' : 'block';
    });

    // NO cerrar el menú cuando se hace clic dentro
    targetMenu.addEventListener('click', function(e) {
      e.stopPropagation();
    });

    // Cerrar menú al hacer click fuera
    document.addEventListener('click', function(e) {
      if (!targetSelector.contains(e.target) && !targetMenu.contains(e.target)) {
        targetMenu.style.display = 'none';
      }
    });
  }

  // ⭐ OPCIÓN: TODA LA INSTITUCIÓN (deselecciona checkboxes)
  const singleItem = document.querySelector('.target-item-single');
  if (singleItem) {
    singleItem.addEventListener('click', function(e) {
      e.stopPropagation();
      const value = this.getAttribute('data-val');
      selectedTarget = value;
      
      // Deseleccionar todos los checkboxes
      document.querySelectorAll('.group-checkbox').forEach(cb => cb.checked = false);
      
      updateTargetLabel();
      if (targetMenu) targetMenu.style.display = 'none';
    });
  }

  // ⭐ BOTÓN CONFIRMAR SELECCIÓN MÚLTIPLE
  const confirmBtn = document.getElementById('confirm-selection');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      
      const checkedBoxes = Array.from(document.querySelectorAll('.group-checkbox:checked'));
      
      if (checkedBoxes.length === 0) {
        alert('Por favor selecciona al menos un grupo');
        return;
      }
      
      // Crear array de grupos seleccionados
      selectedTarget = checkedBoxes.map(cb => cb.value).join(', ');
      
      updateTargetLabel();
      if (targetMenu) targetMenu.style.display = 'none';
    });
  }

  // Botón publicar
  const publishBtn = document.getElementById('publish-btn');
  if (publishBtn) {
    publishBtn.addEventListener('click', publishAnnouncement);
  }
}

// ⭐ FUNCIÓN PARA ACTUALIZAR LABEL DE DESTINO
function updateTargetLabel() {
  const targetLabel = document.getElementById('target-label');
  const previewTarget = document.getElementById('previewTarget');
  
  if (targetLabel) {
    targetLabel.textContent = selectedTarget || 'Seleccionar destinatario(s)';
  }
  if (previewTarget) {
    previewTarget.textContent = 'Destino: ' + (selectedTarget || '—');
  }
}

// Publicar anuncio
function publishAnnouncement() {
  const titleInput = document.getElementById('anuncio-title');
  const textarea = document.getElementById('anuncio-text');
  
  const title = titleInput ? titleInput.value.trim() : '';
  const content = textarea ? textarea.value.trim() : '';

  if (!title) {
    alert('Por favor escribe el título del anuncio');
    return;
  }

  if (!content) {
    alert('Por favor escribe el contenido del anuncio');
    return;
  }

  if (!selectedTarget) {
    alert('Por favor selecciona un destinatario');
    return;
  }

  if (!currentUserData.email) {
    alert('Error: Usuario no identificado. Por favor inicia sesión nuevamente.');
    return;
  }

  // Deshabilitar botón
  const publishBtn = document.getElementById('publish-btn');
  if (publishBtn) {
    publishBtn.disabled = true;
    publishBtn.textContent = 'Publicando...';
  }

  // Enviar a la API
  fetch('/edualerta/edualerta/api/add_notice.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      title: title,
      content: content,
      target: selectedTarget,
      author_email: currentUserData.email,
      author_name: currentUserData.name
    })
  })
  .then(response => response.json())
  .then(data => {
    console.log('Respuesta API:', data);
    
    if (data.success) {
      // Mostrar overlay de éxito
      const overlay = document.getElementById('publish-overlay');
      if (overlay) {
        overlay.style.display = 'flex';
        
        setTimeout(() => {
          overlay.style.display = 'none';
          window.location.href = 'home.html';
        }, 2000);
      }
    } else {
      alert('Error al publicar: ' + (data.message || 'Error desconocido'));
      
      // Rehabilitar botón
      if (publishBtn) {
        publishBtn.disabled = false;
        publishBtn.textContent = 'Publicar anuncio';
      }
    }
  })
  .catch(error => {
    console.error('Error:', error);
    alert('Error de conexión. Verifica tu internet.');
    
    // Rehabilitar botón
    if (publishBtn) {
      publishBtn.disabled = false;
      publishBtn.textContent = 'Publicar anuncio';
    }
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