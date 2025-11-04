<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Método no permitido');
}

$data = json_decode(file_get_contents('php://input'), true);

// Validar datos recibidos
if (!isset($data['email'])) {
    sendResponse(false, 'Email es requerido');
}

$email = trim($data['email']);
$conn = getConnection();

// Verificar que el usuario existe
$stmt = $conn->prepare("SELECT email FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Usuario no encontrado');
}
$stmt->close();

// Eliminar sesiones activas del usuario
$stmt = $conn->prepare("DELETE FROM user_sessions WHERE user_email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->close();

// Registrar actividad de cierre de sesión
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
logActivity($conn, $email, 'logout', 'Sesión cerrada', $ip);

$conn->close();

sendResponse(true, 'Sesión cerrada exitosamente', [
    'email' => $email
]);
?>