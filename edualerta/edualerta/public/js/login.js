// Iniciar sesión - CONECTADO CON API
function loginUser() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const role = document.getElementById('login-roleInput').value;
  const grade = document.getElementById('login-gradeInput').value;

  if (!email || !password || !role) {
    alert('Por favor completa todos los campos');
    return;
  }

  if (role === 'Estudiante' && !grade) {
    alert('Por favor selecciona tu grado');
    return;
  }

  const apiUrl = '/edualerta/edualerta/api/login.php';

  console.log('🔗 Conectando a:', apiUrl);
  console.log('📧 Email:', email);
  console.log('👤 Role:', role);
  console.log('🎓 Grade:', grade);

  // ⭐ AHORA ENVIAMOS ROLE Y GRADE AL API
  fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: email,
      password: password,
      role: role,
      grade: grade
    })
  })
  .then(response => {
    console.log('✅ Status:', response.status);
    
    return response.text().then(text => {
      console.log('📄 Respuesta cruda:', text);
      
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('❌ Error parseando JSON:', e);
        console.error('📝 Texto recibido:', text);
        throw new Error('La respuesta del servidor no es JSON válido. Revisa la consola.');
      }
    });
  })
  .then(data => {
    console.log('✅ Datos parseados:', data);
    
    if (data.success) {
      const userData = {
        id: data.data.user.id,
        email: data.data.user.email,
        name: data.data.user.name,
        role: data.data.user.role,
        grade: data.data.user.grade || 'N/A',
        session_token: data.data.session_token
      };
      
      localStorage.setItem('edualerta_user_data', JSON.stringify(userData));
      
      console.log('🎉 Login exitoso, redirigiendo a home...');
      
      window.location.href = 'home.html';
    } else {
      alert('❌ Error: ' + data.message);
    }
  })
  .catch(error => {
    console.error('💥 Error completo:', error);
    alert('❌ Error al conectar con el servidor.\n\n' + error.message);
  });
}

// Dropdown de rol
function toggleLoginRoleDropdown() {
  const menu = document.getElementById("login-roleMenu");
  if (!menu) return;
  menu.style.display = menu.style.display === "flex" ? "none" : "flex";
}

function selectLoginRole(val) {
  const inp = document.getElementById("login-roleInput");
  if (inp) inp.value = val;
  const menu = document.getElementById("login-roleMenu");
  if (menu) menu.style.display = 'none';

  const gradeContainer = document.getElementById('login-grade-container');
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

// ⭐ MOSTRAR/OCULTAR CONTRASEÑA
window.addEventListener('DOMContentLoaded', function() {
  const toggleBtn = document.getElementById('toggleLoginPassword');
  const passwordInput = document.getElementById('login-password');

  if (toggleBtn && passwordInput) {
    toggleBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      
      // Cambiar tipo de input
      if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.classList.remove('fa-eye');
        toggleBtn.classList.add('fa-eye-slash');
      } else {
        passwordInput.type = 'password';
        toggleBtn.classList.remove('fa-eye-slash');
        toggleBtn.classList.add('fa-eye');
      }
    });
  }
});