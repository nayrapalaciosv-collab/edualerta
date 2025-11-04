<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Método no permitido');
}

$data = json_decode(file_get_contents('php://input'), true);

// Validar datos recibidos
if (!isset($data['event_id']) || !isset($data['user_email'])) {
    sendResponse(false, 'ID del evento y email son requeridos');
}

$event_id = intval($data['event_id']);
$user_email = trim($data['user_email']);

$conn = getConnection();

// Verificar que el evento existe
$stmt = $conn->prepare("SELECT organizer, title FROM events WHERE id = ?");
$stmt->bind_param("i", $event_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Evento no encontrado');
}

$event = $result->fetch_assoc();
$stmt->close();

// Verificar permisos: solo el organizador o un admin pueden eliminar
$stmt = $conn->prepare("SELECT role FROM users WHERE email = ?");
$stmt->bind_param("s", $user_email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Usuario no encontrado');
}

$user = $result->fetch_assoc();
$stmt->close();

if ($event['organizer'] !== $user_email && $user['role'] !== 'admin') {
    $conn->close();
    sendResponse(false, 'No tienes permisos para eliminar este evento');
}

// Eliminar el evento
$stmt = $conn->prepare("DELETE FROM events WHERE id = ?");
$stmt->bind_param("i", $event_id);

if (!$stmt->execute()) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Error al eliminar el evento');
}

$stmt->close();

// Registrar actividad
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
logActivity($conn, $user_email, 'delete_event', "Evento eliminado: {$event['title']}", $ip);

$conn->close();

sendResponse(true, 'Evento eliminado exitosamente', [
    'event_id' => $event_id
]);
?>