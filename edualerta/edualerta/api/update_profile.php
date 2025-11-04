<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Método no permitido');
}

$data = json_decode(file_get_contents('php://input'), true);

$user_email = $data['user_email'] ?? '';
$name = $data['name'] ?? '';
$new_email = $data['new_email'] ?? $user_email;
$role = $data['role'] ?? '';
$grade = $data['grade'] ?? null;

if (empty($user_email) || empty($name) || empty($role)) {
    sendResponse(false, 'Email, nombre y rol son requeridos');
}

// Si el rol es estudiante, el grado es obligatorio
if ($role === 'Estudiante' && empty($grade)) {
    sendResponse(false, 'El grado es obligatorio para estudiantes');
}

// Si cambió el email, validar el nuevo
if ($new_email !== $user_email && !validateInstitutionalEmail($new_email)) {
    sendResponse(false, 'El nuevo email debe ser institucional');
}

$conn = getConnection();

// Si cambió el email, verificar que no esté en uso
if ($new_email !== $user_email) {
    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ? AND email != ?");
    $stmt->bind_param("ss", $new_email, $user_email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        $stmt->close();
        $conn->close();
        sendResponse(false, 'El nuevo email ya está en uso');
    }
    $stmt->close();
}

// Actualizar usuario
$stmt = $conn->prepare("UPDATE users SET name = ?, email = ?, role = ?, grade = ? WHERE email = ?");
$stmt->bind_param("sssss", $name, $new_email, $role, $grade, $user_email);

if (!$stmt->execute()) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Error al actualizar perfil');
}
$stmt->close();

// Si cambió el email, actualizar referencias en otras tablas
if ($new_email !== $user_email) {
    // Actualizar user_profiles
    $conn->query("UPDATE user_profiles SET user_email = '$new_email' WHERE user_email = '$user_email'");
    
    // Actualizar notifications_settings
    $conn->query("UPDATE notifications_settings SET user_email = '$new_email' WHERE user_email = '$user_email'");
    
    // Actualizar favorites
    $conn->query("UPDATE favorites SET user_email = '$new_email' WHERE user_email = '$user_email'");
}

// Registrar actividad
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
logActivity($conn, $new_email, 'actualizar_perfil', 'Perfil actualizado', $ip);

$conn->close();

sendResponse(true, 'Perfil actualizado exitosamente', [
    'name' => $name,
    'email' => $new_email,
    'role' => $role,
    'grade' => $grade
]);
?>