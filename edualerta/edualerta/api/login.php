<?php
// ⭐ NO DEBE HABER NINGÚN ESPACIO O LÍNEA ANTES DE ESTE <?php

// Configuración estricta
error_reporting(0);
ini_set('display_errors', 0);

// Iniciar buffer
ob_start();

// Headers
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    ob_end_clean();
    exit;
}

// Función para responder
function respond($success, $message, $data = null) {
    while (ob_get_level()) {
        ob_end_clean();
    }
    
    $response = array('success' => $success, 'message' => $message);
    if ($data !== null) {
        $response['data'] = $data;
    }
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

// Validar método
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Solo se permite POST');
}

// Leer JSON
$json = file_get_contents('php://input');
$data = json_decode($json, true);

if (!$data) {
    respond(false, 'JSON inválido');
}

// ⭐ Obtener datos (ahora incluyendo rol y grado del formulario)
$email = isset($data['email']) ? trim($data['email']) : '';
$password = isset($data['password']) ? $data['password'] : '';
$loginRole = isset($data['role']) ? trim($data['role']) : '';
$loginGrade = isset($data['grade']) ? trim($data['grade']) : null;

// Validar campos obligatorios
if (empty($email) || empty($password)) {
    respond(false, 'Email y contraseña son obligatorios');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Email inválido');
}

// Conectar BD
$conn = new mysqli('localhost', 'root', '', 'edualerta');

if ($conn->connect_error) {
    respond(false, 'Error de conexión a BD');
}

$conn->set_charset('utf8mb4');

// Buscar usuario
$stmt = $conn->prepare("SELECT id, name, email, password, role, grade FROM users WHERE email = ?");
if (!$stmt) {
    $conn->close();
    respond(false, 'Error preparando consulta');
}

$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();
$stmt->close();

if (!$user) {
    $conn->close();
    respond(false, 'Usuario no encontrado');
}

// ⭐ VERIFICAR CONTRASEÑA
if (!password_verify($password, $user['password'])) {
    $conn->close();
    respond(false, 'Contraseña incorrecta');
}

// ⭐ VALIDAR ROL (si se envió en el login)
if (!empty($loginRole) && $loginRole !== $user['role']) {
    $conn->close();
    respond(false, 'El rol seleccionado no coincide con tu cuenta registrada');
}

// ⭐ VALIDAR GRADO (solo si el usuario es estudiante)
if ($user['role'] === 'Estudiante') {
    if (!empty($loginGrade) && $loginGrade !== $user['grade']) {
        $conn->close();
        respond(false, 'El grado seleccionado no coincide con tu cuenta registrada');
    }
}

// Generar token (compatible PHP 5.6)
$sessionToken = bin2hex(openssl_random_pseudo_bytes(32));
$expiresAt = date('Y-m-d H:i:s', strtotime('+7 days'));

// Datos de sesión
$ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'unknown';
$userAgent = isset($_SERVER['HTTP_USER_AGENT']) ? $_SERVER['HTTP_USER_AGENT'] : 'unknown';

$conn->close();

// Responder
respond(true, 'Login exitoso', array(
    'user' => array(
        'id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'grade' => $user['grade']
    ),
    'session_token' => $sessionToken,
    'expires_at' => $expiresAt
));