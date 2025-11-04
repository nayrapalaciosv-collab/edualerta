<?php
// Configuración de la base de datos
define('DB_HOST', 'localhost');
define('DB_NAME', 'edualerta');
define('DB_USER', 'root');
define('DB_PASS', '');

// Crear conexión PDO global
try {
    $pdo = new PDO(
        "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
        DB_USER,
        DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );
} catch (PDOException $e) {
    die(json_encode(['success' => false, 'message' => 'Error de conexión: ' . $e->getMessage()]));
}

// Headers para CORS
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Manejar preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ============================================
// FUNCIONES DE UTILIDAD
// ============================================

/**
 * Enviar respuesta JSON
 */
function sendResponse($success, $message, $data = null) {
    $response = [
        'success' => $success,
        'message' => $message
    ];
    
    if ($data !== null) {
        $response = array_merge($response, $data);
    }
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit();
}

/**
 * Validar email institucional
 */
function validateInstitutionalEmail($email) {
    // Acepta emails del dominio institucional
    $pattern = '/^[a-zA-Z0-9._%+-]+@iesanjuanboscocampovaldes\.edu\.co$/';
    
    // Para desarrollo, también acepta @escuela.com
    $patternDev = '/^[a-zA-Z0-9._%+-]+@escuela\.com$/';
    
    return preg_match($pattern, $email) || preg_match($patternDev, $email);
}

/**
 * Registrar actividad en activity_log
 */
function logActivity($pdo, $userId, $action, $description, $ipAddress) {
    try {
        $stmt = $pdo->prepare("
            INSERT INTO activity_log (user_id, action, description, ip_address, created_at) 
            VALUES (?, ?, ?, ?, NOW())
        ");
        $stmt->execute([$userId, $action, $description, $ipAddress]);
    } catch (PDOException $e) {
        error_log("Error logging activity: " . $e->getMessage());
    }
}

/**
 * Obtener conexión PDO (para compatibilidad)
 */
function getConnection() {
    global $pdo;
    return $pdo;
}

/**
 * Verificar si el usuario está autenticado
 */
function isAuthenticated() {
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    
    if (empty($token)) {
        return false;
    }
    
    $token = str_replace('Bearer ', '', $token);
    
    global $pdo;
    $stmt = $pdo->prepare("
        SELECT user_id 
        FROM user_sessions 
        WHERE session_token = ? 
        AND expires_at > NOW()
    ");
    $stmt->execute([$token]);
    
    return $stmt->fetch() !== false;
}

/**
 * Obtener usuario por token
 */
function getUserByToken($token) {
    global $pdo;
    
    $token = str_replace('Bearer ', '', $token);
    
    $stmt = $pdo->prepare("
        SELECT u.* 
        FROM users u
        INNER JOIN user_sessions s ON u.id = s.user_id
        WHERE s.session_token = ? 
        AND s.expires_at > NOW()
    ");
    $stmt->execute([$token]);
    
    return $stmt->fetch();
}
?>