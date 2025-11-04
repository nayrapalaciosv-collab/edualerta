<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Método no permitido');
}

$input = file_get_contents('php://input');
$data = json_decode($input, true);

$email = $data['email'] ?? '';
$current_password = $data['current_password'] ?? '';
$new_password = $data['new_password'] ?? '';

if (empty($email) || empty($current_password) || empty($new_password)) {
    sendResponse(false, 'Todos los campos son requeridos');
}

if (strlen($new_password) < 6) {
    sendResponse(false, 'La nueva contraseña debe tener al menos 6 caracteres');
}

$conn = getConnection();

// Verificar contraseña actual
$stmt = $conn->prepare("SELECT password FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();
$stmt->close();

if (!$user) {
    $conn->close();
    sendResponse(false, 'Usuario no encontrado');
}

// Limpiar espacios en blanco de ambas contraseñas antes de comparar
$db_password = trim($user['password']);
$sent_password = trim($current_password);

// Verificar que la contraseña actual sea correcta
if ($db_password !== $sent_password) {
    $conn->close();
    sendResponse(false, 'La contraseña actual es incorrecta');
}

// Guardar la nueva contraseña SIN espacios
$new_password_clean = trim($new_password);

// Actualizar contraseña
$stmt = $conn->prepare("UPDATE users SET password = ? WHERE email = ?");
$stmt->bind_param("ss", $new_password_clean, $email);

if ($stmt->execute()) {
    $stmt->close();
    $conn->close();
    sendResponse(true, 'Contraseña actualizada correctamente');
} else {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Error al actualizar la contraseña');
}
?>