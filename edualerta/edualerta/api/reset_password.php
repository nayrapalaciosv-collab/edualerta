<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Método no permitido');
}

$data = json_decode(file_get_contents('php://input'), true);

// Validar datos recibidos
if (!isset($data['token']) || !isset($data['new_password'])) {
    sendResponse(false, 'Token y nueva contraseña son requeridos');
}

$token = trim($data['token']);
$new_password = trim($data['new_password']);

// Validar longitud de contraseña
if (strlen($new_password) < 6) {
    sendResponse(false, 'La contraseña debe tener al menos 6 caracteres');
}

$conn = getConnection();

// Verificar que el token existe y no ha expirado
$stmt = $conn->prepare("SELECT user_email, expires_at FROM password_resets WHERE token = ? AND used = 0");
$stmt->bind_param("s", $token);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Token inválido o ya usado');
}

$reset = $result->fetch_assoc();
$stmt->close();

// Verificar si el token ha expirado
if (strtotime($reset['expires_at']) < time()) {
    $conn->close();
    sendResponse(false, 'El token ha expirado. Solicita un nuevo restablecimiento');
}

$user_email = $reset['user_email'];

// Hash de la nueva contraseña
$hashed_password = password_hash($new_password, PASSWORD_DEFAULT);

// Actualizar la contraseña del usuario
$stmt = $conn->prepare("UPDATE users SET password = ? WHERE email = ?");
$stmt->bind_param("ss", $hashed_password, $user_email);

if (!$stmt->execute()) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Error al actualizar la contraseña');
}

$stmt->close();

// Marcar el token como usado
$stmt = $conn->prepare("UPDATE password_resets SET used = 1 WHERE token = ?");
$stmt->bind_param("s", $token);
$stmt->execute();
$stmt->close();

// Registrar actividad
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
logActivity($conn, $user_email, 'password_reset', 'Contraseña restablecida exitosamente', $ip);

$conn->close();

sendResponse(true, 'Contraseña actualizada exitosamente', [
    'email' => $user_email
]);
?>