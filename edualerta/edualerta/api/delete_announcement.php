<?php
error_reporting(0);
ini_set('display_errors', 0);
ob_start();

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    ob_end_clean();
    exit;
}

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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Solo se permite POST');
}

$json = file_get_contents('php://input');
$data = json_decode($json, true);

if (!$data) {
    respond(false, 'JSON inválido');
}

$announcement_id = isset($data['announcement_id']) ? intval($data['announcement_id']) : 0;
$user_email = isset($data['user_email']) ? trim($data['user_email']) : '';

if (!$announcement_id || !$user_email) {
    respond(false, 'Datos incompletos');
}

$conn = new mysqli('localhost', 'root', '', 'edualerta');

if ($conn->connect_error) {
    respond(false, 'Error de conexión a BD');
}

$conn->set_charset('utf8mb4');

// ⭐ CORREGIDO: Buscar por author_email en vez de created_by
$stmt = $conn->prepare("SELECT author_email FROM announcements WHERE id = ?");
$stmt->bind_param("i", $announcement_id);
$stmt->execute();
$result = $stmt->get_result();
$announcement = $result->fetch_assoc();
$stmt->close();

if (!$announcement) {
    $conn->close();
    respond(false, 'Anuncio no encontrado');
}

// ⭐ CORREGIDO: Comparar con author_email
if ($announcement['author_email'] !== $user_email) {
    $conn->close();
    respond(false, 'No tienes permiso para eliminar este anuncio');
}

// Eliminar el anuncio
$stmt = $conn->prepare("DELETE FROM announcements WHERE id = ?");
$stmt->bind_param("i", $announcement_id);

if ($stmt->execute()) {
    $stmt->close();
    $conn->close();
    respond(true, 'Anuncio eliminado correctamente');
} else {
    $stmt->close();
    $conn->close();
    respond(false, 'Error al eliminar el anuncio');
}