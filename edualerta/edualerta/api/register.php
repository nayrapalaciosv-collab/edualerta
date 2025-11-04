<?php
// Desactivar TODOS los errores visibles
error_reporting(0);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

// Limpiar cualquier output previo
if (ob_get_level()) ob_end_clean();
ob_start();

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Método no permitido');
}

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (json_last_error() !== JSON_ERROR_NONE) {
    sendResponse(false, 'JSON inválido');
}

$name = isset($data['name']) ? trim($data['name']) : '';
$email = isset($data['email']) ? trim($data['email']) : '';
$password = isset($data['password']) ? $data['password'] : '';
$role = isset($data['role']) ? trim($data['role']) : '';
$grade = isset($data['grade']) ? trim($data['grade']) : null;
// Validar formato de contraseña
if (strlen($password) < 6 || strlen($password) > 8) {
    sendResponse(false, 'La contraseña debe tener entre 6 y 8 caracteres');
}

if (!preg_match('/\d/', $password)) {
    sendResponse(false, 'La contraseña debe contener al menos un número');
}
// Validaciones
if (empty($name) || empty($email) || empty($password) || empty($role)) {
    sendResponse(false, 'Todos los campos son obligatorios');
}

if (!validateInstitutionalEmail($email)) {
    sendResponse(false, 'Debe usar un correo institucional válido (@iesanjuanboscocampovaldes.edu.co)');
}

if ($role === 'Estudiante' && empty($grade)) {
    sendResponse(false, 'El grado es obligatorio para estudiantes');
}

try {
    $conn = getConnection();
    
    // Verificar si el email ya existe
    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    if (!$stmt) {
        throw new Exception('Error al preparar consulta: ' . $conn->error);
    }
    
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        $stmt->close();
        $conn->close();
        sendResponse(false, 'Este correo ya está registrado');
    }
    $stmt->close();
    
    // Hash de contraseña
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    
    // Determinar rol para la columna 'rol' ENUM
    $rolEnum = ($role === 'Estudiante') ? 'estudiante' : 'personal';
    
    // Insertar usuario
    $stmt = $conn->prepare("INSERT INTO users (name, email, password, rol, role, grade) VALUES (?, ?, ?, ?, ?, ?)");
    if (!$stmt) {
        throw new Exception('Error al preparar insert: ' . $conn->error);
    }
    
    $stmt->bind_param("ssssss", $name, $email, $hashedPassword, $rolEnum, $role, $grade);
    
    if (!$stmt->execute()) {
        throw new Exception('Error al ejecutar insert: ' . $stmt->error);
    }
    
    $userId = $conn->insert_id;
    $stmt->close();
    
    // Crear perfil de usuario
    $stmt2 = $conn->prepare("INSERT INTO user_profiles (user_id) VALUES (?)");
    if ($stmt2) {
        $stmt2->bind_param("i", $userId);
        $stmt2->execute();
        $stmt2->close();
    }
    
    // Crear configuración de notificaciones
    $stmt3 = $conn->prepare("INSERT INTO notifications_settings (user_id, email_notifications, push_notifications) VALUES (?, 1, 1)");
    if ($stmt3) {
        $stmt3->bind_param("i", $userId);
        $stmt3->execute();
        $stmt3->close();
    }
    
    // Registrar actividad
    $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'unknown';
    $stmt4 = $conn->prepare("INSERT INTO activity_log (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)");
    if ($stmt4) {
        $action = 'registro';
        $description = 'Usuario registrado exitosamente';
        $stmt4->bind_param("isss", $userId, $action, $description, $ip);
        $stmt4->execute();
        $stmt4->close();
    }
    
    $conn->close();
    
    // Limpiar buffer y enviar respuesta limpia
    ob_end_clean();
    
    sendResponse(true, 'Usuario registrado exitosamente', [
        'user' => [
            'id' => $userId,
            'name' => $name,
            'email' => $email,
            'role' => $role,
            'grade' => $grade
        ]
    ]);
    
} catch (Exception $e) {
    if (isset($conn)) {
        $conn->close();
    }
    ob_end_clean();
    sendResponse(false, 'Error en el servidor: ' . $e->getMessage());
}
?>