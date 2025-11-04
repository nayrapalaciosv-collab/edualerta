// Constantes de almacenamiento
const STORAGE_KEY = 'edualerta_destacados_v1';

// Datos del usuario actual
let currentUserData = {
  email: '',
  name: '',
  role: '',
  grade: '',
  password: ''
};

// Función para escapar HTML
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function(m){ 
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; 
  });
}

// Funciones de localStorage para destacados
function getStoredDestacados() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.warn('Error parseando destacados en localStorage', e);
    return [];
  }
}

function setStoredDestacados(arr) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  } catch (e) {
    console.warn('No se pudo guardar destacados', e);
  }
}

// Menú lateral
function toggleMenu() {
  const sb = document.getElementById('sidebar');
  if (!sb) return;
  sb.classList.toggle('active');
}

function closeSidebar() {
  const sb = document.getElementById('sidebar');
  if (!sb) return;
  sb.classList.remove('active');
}

function volverMenu() {
  window.location.href = 'home.html';
}

// Sistema de búsqueda
const searchablePages = [
  { name: 'Configuración', keywords: ['configuracion', 'ajustes', 'settings'], action: () => window.location.href = 'configuracion.html' },
  { name: 'Mi Perfil', keywords: ['perfil', 'profile', 'cuenta', 'usuario'], action: () => window.location.href = 'profile.html' },
  { name: 'Agregar Aviso', keywords: ['agregar', 'nuevo', 'crear', 'aviso', 'anuncio'], action: () => window.location.href = 'agregar-aviso.html' },
  { name: 'Aulas', keywords: ['aulas', 'clase', 'salon'], action: () => window.location.href = 'aulas.html' },
  { name: 'Institución', keywords: ['institucion', 'institucional'], action: () => window.location.href = 'institucion.html' },
  { name: 'Destacados', keywords: ['destacados', 'favoritos', 'guardados'], action: () => window.location.href = 'destacados.html' },
  { name: 'Quiénes Somos', keywords: ['quienes', 'equipo', 'nosotros', 'about'], action: () => window.location.href = 'equipos.html' }
];

function handleSearch() {
  const input = document.getElementById('searchInput');
  const resultsContainer = document.getElementById('searchResults');
  if (!input || !resultsContainer) return;
  
  const query = input.value.trim().toLowerCase();

  if (!query) {
    resultsContainer.classList.remove('active');
    return;
  }

  const results = [];

  // Buscar en anuncios
  const allCards = document.querySelectorAll('#notices-container .card');
  allCards.forEach(card => {
    if (card.style.display === 'none') return;
   
    const title = card.querySelector('h3')?.textContent || '';
    const text = card.querySelector('p')?.textContent || '';
    const searchText = (title + ' ' + text).toLowerCase();
   
    if (searchText.includes(query)) {
      results.push({
        type: 'anuncio',
        title: title,
        text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
        action: () => {
          resultsContainer.classList.remove('active');
          input.value = '';
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          card.style.animation = 'pulse 0.5s';
          setTimeout(() => { card.style.animation = ''; }, 500);
        }
      });
    }
  });

  // Buscar en páginas/secciones
  searchablePages.forEach(page => {
    const searchIn = page.name.toLowerCase() + ' ' + page.keywords.join(' ');
    if (searchIn.includes(query)) {
      results.push({
        type: 'seccion',
        title: page.name,
        text: '',
        action: () => {
          resultsContainer.classList.remove('active');
          input.value = '';
          page.action();
        }
      });
    }
  });

  // Mostrar resultados
  if (results.length === 0) {
    resultsContainer.innerHTML = '<div class="search-no-results">No se encontraron resultados</div>';
  } else {
    resultsContainer.innerHTML = results.map(r => `
      <div class="search-result-item" onclick="executeSearchResult(${results.indexOf(r)})">
        <div class="search-result-type">${r.type === 'anuncio' ? 'ANUNCIO' : 'SECCIÓN'}</div>
        <div class="search-result-title">${escapeHtml(r.title)}</div>
        ${r.text ? `<div class="search-result-text">${escapeHtml(r.text)}</div>` : ''}
      </div>
    `).join('');
  }

  resultsContainer.classList.add('active');
  window._searchResults = results;
}

function executeSearchResult(index) {
  if (window._searchResults && window._searchResults[index]) {
    window._searchResults[index].action();
  }
}

// Cerrar resultados al hacer clic fuera
document.addEventListener('click', function(e) {
  const searchBar = document.querySelector('.search-bar');
  const resultsContainer = document.getElementById('searchResults');
  if (searchBar && resultsContainer && !searchBar.contains(e.target)) {
    resultsContainer.classList.remove('active');
  }
});

// Sistema de destacados (estrellas) - CONECTADO CON API
document.addEventListener('click', function(e){
  if (e.target && e.target.classList && e.target.classList.contains('star')) {
    const starEl = e.target;
    const cardEl = starEl.closest('.card');
    if (!cardEl) return;
    const id = cardEl.getAttribute('data-id');
    if (!id) return;
    
    // Toggle visual
    starEl.classList.toggle('active');
    
    // Guardar en API
    toggleFavoriteAPI(id);
  }
});

// Toggle favorito en la API
function toggleFavoriteAPI(noticeId) {
  const userData = JSON.parse(localStorage.getItem('edualerta_user_data') || '{}');
  
  if (!userData.id) {
    alert('Debes iniciar sesión para marcar favoritos');
    return;
  }
  
  fetch('../../api/toggle_favorite.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      user_id: userData.id,
      notice_id: noticeId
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

// Sistema de agregar anuncio - CONECTADO CON API
let _agregar_inited = false;

function initAgregarAnuncioControls() {
  if (_agregar_inited) return;
  _agregar_inited = true;

  const textEl = document.getElementById('anuncioText');
  const publishBtn = document.getElementById('publishBtn');
  const targetSelector = document.getElementById('targetSelector');
  const targetMenu = document.getElementById('targetMenu');
  const targetLabel = document.getElementById('targetLabel');
  const selectedPillWrapper = document.getElementById('selectedPillWrapper');
  const previewText = document.getElementById('previewText');
  const previewTarget = document.getElementById('previewTarget');

  if (!textEl || !publishBtn || !targetSelector || !targetMenu) return;

  function setTarget(val) {
    if (!val) return;
    targetLabel.textContent = val;
    selectedPillWrapper.innerHTML = `<div class="selected-pill">${escapeHtml(val)} <button style="background:transparent;border:none;margin-left:8px;font-weight:900;cursor:pointer;" id="removePillBtn">&times;</button></div>`;
    previewTarget.textContent = 'Destino: ' + val;
    publishBtn.disabled = !textEl.value.trim();
    const rem = document.getElementById('removePillBtn');
    if (rem) rem.addEventListener('click', function(){ removeSelectedTarget(); });
  }

  function removeSelectedTarget() {
    targetLabel.textContent = 'Seleccionar destinatario';
    selectedPillWrapper.innerHTML = '';
    previewTarget.textContent = 'Destino: —';
  }

  targetSelector.addEventListener('click', function(e){
    e.stopPropagation();
    targetMenu.style.display = targetMenu.style.display === 'block' ? 'none' : 'block';
  });

  targetMenu.querySelectorAll('.target-item').forEach(item => {
    item.addEventListener('click', function(e){
      const val = item.getAttribute('data-val');
      setTarget(val);
      targetMenu.style.display = 'none';
    });
  });

  document.addEventListener('click', function(ev){
    if (targetMenu && !targetMenu.contains(ev.target) && !targetSelector.contains(ev.target)) {
      targetMenu.style.display = 'none';
    }
  });

  textEl.addEventListener('input', function(){
    previewText.textContent = textEl.value.trim() ? textEl.value : 'Texto del anuncio...';
    publishBtn.disabled = !textEl.value.trim();
  });

  // Publicar aviso - CONECTADO CON API
  publishBtn.addEventListener('click', function(){
    const text = textEl.value.trim();
    if (!text) return;
    
    const userData = JSON.parse(localStorage.getItem('edualerta_user_data') || '{}');
    
    if (!userData.id) {
      alert('Debes iniciar sesión para publicar avisos');
      return;
    }
    
    const target = targetLabel.textContent && targetLabel.textContent !== 'Seleccionar destinatario' ? targetLabel.textContent : 'Toda la Institucion';
    const title = text.substring(0, 50);
    
    // Enviar a la API
    fetch('../../api/add_notice.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        user_id: userData.id,
        title: title,
        text: text,
        target: target
      })
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        showPublishOverlay(function(){
          window.location.href = 'home.html';
        });
      } else {
        alert('Error: ' + data.message);
      }
    })
    .catch(error => {
      console.error('Error:', error);
      alert('Error al publicar el aviso');
    });
  });
}

function showPublishOverlay(callback) {
  const overlay = document.getElementById('publishOverlay');
  if (!overlay) {
    if (typeof callback === 'function') callback();
    return;
  }
  overlay.style.display = 'flex';
  overlay.setAttribute('aria-hidden','false');
  setTimeout(function(){
    overlay.style.display = 'none';
    overlay.setAttribute('aria-hidden','true');
    if (typeof callback === 'function') callback();
  }, 1500);
}

// Inicializar controles si estamos en la página de agregar anuncio
if (document.getElementById('agregar-anuncio-page')) {
  window.addEventListener('load', initAgregarAnuncioControls);
}

// Cargar datos de usuario desde localStorage al cargar
window.addEventListener('load', function() {
  try {
    const userData = localStorage.getItem('edualerta_user_data');
    if (userData) {
      currentUserData = JSON.parse(userData);
    }
  } catch(e) {
    console.warn('Error cargando datos de usuario', e);
  }
});