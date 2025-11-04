// Validar contraseña en tiempo real
function validatePassword(password) {
  const errors = [];
  
  // Validar longitud
  if (password.length < 6) {
    errors.push('La contraseña debe tener al menos 6 caracteres');
  }
  if (password.length > 8) {
    errors.push('La contraseña no puede tener más de 8 caracteres');
  }
  
  // Validar que tenga al menos un número
  if (!/\d/.test(password)) {
    errors.push('La contraseña debe contener al menos un número');
  }
  
  return errors;
}

// Registrar usuario - CONECTADO CON API
function registerUser() {
  const name = document.getElementById('register-name').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;
  const role = document.getElementById('occupationInput').value;
  const grade = document.getElementById('register-gradeInput').value;

  if (!email || !password || !role || !name) {
    alert('Por favor completa todos los campos');
    return;
  }

  // Validar contraseña
  const passwordErrors = validatePassword(password);
  if (passwordErrors.length > 0) {
    alert('Errores en la contraseña:\n' + passwordErrors.join('\n'));
    return;
  }

  if (role === 'Estudiante' && !grade) {
    alert('Por favor selecciona tu grado');
    return;
  }

  // Determinar la ruta correcta del API
  const apiUrl = '../../api/register.php';

  console.log('Enviando datos a:', apiUrl);
  console.log('Datos:', { name, email, role, grade });

  // Enviar datos a la API
  fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: name,
      email: email,
      password: password,
      role: role,
      grade: role === 'Estudiante' ? grade : null
    })
  })
  .then(response => {
    console.log('Status:', response.status);
    console.log('Headers:', response.headers);
    
    // Obtener el texto crudo primero
    return response.text().then(text => {
      console.log('Respuesta cruda:', text);
      
      // Intentar parsear como JSON
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('Error parseando JSON:', e);
        console.error('Texto recibido:', text);
        throw new Error('La respuesta del servidor no es JSON válido. Revisa la consola.');
      }
    });
  })
  .then(data => {
    console.log('Datos parseados:', data);
    
    if (data.success) {
      alert('¡Registro exitoso! Ahora puedes iniciar sesión');
      window.location.href = 'login.html';
    } else {
      alert('Error: ' + data.message);
    }
  })
  .catch(error => {
    console.error('Error completo:', error);
    alert('Error al conectar con el servidor. Revisa la consola (F12) para más detalles.');
  });
}

// Dropdown de ocupación
function toggleDropdown() {
  const menu = document.getElementById("occupationMenu");
  if (!menu) return;
  menu.style.display = menu.style.display === "flex" ? "none" : "flex";
}

function selectOccupation(val) {
  const inp = document.getElementById("occupationInput");
  if (inp) inp.value = val;
  const menu = document.getElementById("occupationMenu");
  if (menu) menu.style.display = 'none';

  const gradeContainer = document.getElementById('register-grade-container');
  if (gradeContainer) {
    gradeContainer.style.display = val === 'Estudiante' ? 'block' : 'none';
  }
}

// Dropdown de grado
function toggleGradeDropdown(context) {
  const menu = document.getElementById(context + "-gradeMenu");
  if (!menu) return;
  menu.style.display = menu.style.display === "flex" ? "none" : "flex";
}

function selectGrade(context, val) {
  const inp = document.getElementById(context + "-gradeInput");
  if (inp) inp.value = val;
  const menu = document.getElementById(context + "-gradeMenu");
  if (menu) menu.style.display = 'none';
}
// ⭐ MOSTRAR/OCULTAR CONTRASEÑA EN REGISTRO
document.addEventListener('DOMContentLoaded', function() {
  const toggleRegisterPassword = document.getElementById('toggleRegisterPassword');
  const registerPasswordInput = document.getElementById('register-password');

  if (toggleRegisterPassword && registerPasswordInput) {
    toggleRegisterPassword.addEventListener('click', function() {
      const type = registerPasswordInput.type === 'password' ? 'text' : 'password';
      registerPasswordInput.type = type;
      
      // Cambiar el icono
      this.classList.toggle('fa-eye');
      this.classList.toggle('fa-eye-slash');
    });
  }
});