<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'PUT' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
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
$stmt = $conn->prepare("SELECT organizer FROM events WHERE id = ?");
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

// Verificar permisos: solo el organizador o un admin pueden editar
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
    sendResponse(false, 'No tienes permisos para editar este evento');
}

// Construir la consulta de actualización dinámicamente
$updates = [];
$params = [];
$types = '';

if (isset($data['title'])) {
    $updates[] = "title = ?";
    $params[] = trim($data['title']);
    $types .= 's';
}

if (isset($data['description'])) {
    $updates[] = "description = ?";
    $params[] = trim($data['description']);
    $types .= 's';
}

if (isset($data['event_date'])) {
    $updates[] = "event_date = ?";
    $params[] = trim($data['event_date']);
    $types .= 's';
}

if (isset($data['event_time'])) {
    $updates[] = "event_time = ?";
    $params[] = trim($data['event_time']);
    $types .= 's';
}

if (isset($data['location'])) {
    $updates[] = "location = ?";
    $params[] = trim($data['location']);
    $types .= 's';
}

if (isset($data['target_audience'])) {
    $updates[] = "target_audience = ?";
    $params[] = trim($data['target_audience']);
    $types .= 's';
}

if (empty($updates)) {
    $conn->close();
    sendResponse(false, 'No hay campos para actualizar');
}

// Agregar el event_id al final
$params[] = $event_id;
$types .= 'i';

$query = "UPDATE events SET " . implode(", ", $updates) . " WHERE id = ?";
$stmt = $conn->prepare($query);
$stmt->bind_param($types, ...$params);

if (!$stmt->execute()) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Error al actualizar el evento');
}

$stmt->close();

// Registrar actividad
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
logActivity($conn, $user_email, 'update_event', "Evento #$event_id actualizado", $ip);

$conn->close();

sendResponse(true, 'Evento actualizado exitosamente', [
    'event_id' => $event_id
]);
?>