<?php
error_reporting(0);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'edualerta');

function getConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    
    if ($conn->connect_error) {
        while (ob_get_level()) {
            ob_end_clean();
        }
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => false,
            'message' => 'Error de conexión a la base de datos'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
    
    $conn->set_charset("utf8mb4");
    return $conn;
}

function sendResponse($success, $message, $data = null) {
    while (ob_get_level()) {
        ob_end_clean();
    }
    
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
        header('Access-Control-Allow-Origin: *');
    }
    
    $response = ['success' => $success, 'message' => $message];
    if ($data !== null) {
        $response['data'] = $data;
    }
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

function validateInstitutionalEmail($email) {
    if (strpos($email, '@iesanjuanboscocampovaldes.edu.co') !== false) {
        return true;
    }
    if (strpos($email, '@gmail.com') !== false || strpos($email, '@escuela.com') !== false) {
        return true;
    }
    return false;
}

date_default_timezone_set('America/Bogota');

if (!headers_sent()) {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

function logActivity($conn, $user_email, $action, $details = '', $ip_address = '') {
    try {
        $stmt = $conn->prepare("INSERT INTO activity_logs (user_email, action, details, ip_address) VALUES (?, ?, ?, ?)");
        if ($stmt) {
            $stmt->bind_param("ssss", $user_email, $action, $details, $ip_address);
            $stmt->execute();
            $stmt->close();
        }
    } catch (Exception $e) {
        error_log("Activity log error: " . $e->getMessage());
    }
}
?>