// Datos del equipo
const teamData = {
  nayra: {
    img: '../assets/nayra.png',
    name: 'Nayra Mariana Palacios Valencia',
    role: 'Líder Analítica',
    description: 'Soy Nayra Mariana Palacios Valencia, tengo 17 años y soy la líder analítica de este proyecto, mi función es organizar la información, revisar los datos y asegurar que todo tenga sentido para que el trabajo quede claro y bien hecho.'
  },
  sara: {
    img: '../assets/sara.png',
    name: 'Sara Acosta Noreña',
    role: 'Diseñadora Gráfica',
    description: 'Soy Sara Acosta Noreña, tengo 16 años y soy la diseñadora gráfica de este proyecto, mi función es crear las imágenes, logos y todos los detalles visuales para que nuestro trabajo se vea atractivo, claro y profesional.'
  },
  estefany: {
    img: '../assets/estefany.png',
    name: 'Estefany Pineda Atehortua',
    role: 'Programadora',
    description: 'Soy Estefany Pineda Atehortúa, tengo 17 años y soy la programadora de este proyecto, mi función es escribir el código, hacer que la página funcione y que cada parte trabaje correctamente.'
  }
};

// Abrir modal del equipo
function openTeamModal(member) {
  const data = teamData[member];
  if (!data) return;

  document.getElementById('modal-img').src = data.img;
  document.getElementById('modal-name').textContent = data.name;
  document.getElementById('modal-role').textContent = data.role;
  document.getElementById('modal-description').textContent = data.description;

  const modal = document.getElementById('team-modal');
  modal.classList.add('active');
}

// Cerrar modal del equipo
function closeTeamModal() {
  const modal = document.getElementById('team-modal');
  modal.classList.remove('active');
}

// Cerrar modal al hacer clic fuera
document.addEventListener('click', function(e) {
  const modal = document.getElementById('team-modal');
  if (e.target === modal) {
    closeTeamModal();
  }
});

function cerrarSesion() {
  localStorage.removeItem('edualerta_user_data');
  window.location.href = 'index.html';
}