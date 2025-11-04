// reset.js - Archivo JavaScript separado para reset.html
// Para usarlo, agrega esta línea en reset.html antes de </body>:
// <script src="../js/reset.js"></script>

function sendResetLink() {
  const email = document.getElementById('reset-email').value;
  
  if (!email) {
    alert('Por favor ingresa tu correo');
    return;
  }
  
  alert('Se ha enviado un enlace de recuperación a ' + email);
  
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 2000);
}