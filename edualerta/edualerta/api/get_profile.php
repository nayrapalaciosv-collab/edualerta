<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Método no permitido');
}

// Obtener email del parámetro GET
if (!isset($_GET['email'])) {
    sendResponse(false, 'Email es requerido');
}

$email = trim($_GET['email']);

$conn = getConnection();

// Obtener datos del usuario y su perfil
$stmt = $conn->prepare("
    SELECT 
        u.email,
        u.name,
        u.role,
        u.grade,
        u.created_at,
        up.bio,
        up.profile_picture,
        up.phone,
        up.address,
        up.birthdate,
        up.emergency_contact,
        up.parent_email,
        up.parent_phone
    FROM users u
    LEFT JOIN user_profiles up ON u.email = up.user_email
    WHERE u.email = ?
");

$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Usuario no encontrado');
}

$user = $result->fetch_assoc();
$stmt->close();

// Registrar actividad
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
logActivity($conn, $email, 'view_profile', 'Perfil consultado', $ip);

$conn->close();

sendResponse(true, 'Perfil obtenido exitosamente', $user);
?>