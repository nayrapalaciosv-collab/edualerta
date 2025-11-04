<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Método no permitido');
}

$data = json_decode(file_get_contents('php://input'), true);

// Validar datos recibidos
if (!isset($data['title']) || !isset($data['event_date']) || !isset($data['organizer'])) {
    sendResponse(false, 'Título, fecha y organizador son requeridos');
}

$title = trim($data['title']);
$description = isset($data['description']) ? trim($data['description']) : '';
$event_date = trim($data['event_date']);
$event_time = isset($data['event_time']) ? trim($data['event_time']) : null;
$location = isset($data['location']) ? trim($data['location']) : '';
$organizer = trim($data['organizer']);
$target_audience = isset($data['target_audience']) ? trim($data['target_audience']) : 'todos';

// Validar campos vacíos
if (empty($title) || empty($event_date) || empty($organizer)) {
    sendResponse(false, 'Los campos obligatorios no pueden estar vacíos');
}

$conn = getConnection();

// Verificar que el organizador existe y es admin o profesor
$stmt = $conn->prepare("SELECT role FROM users WHERE email = ?");
$stmt->bind_param("s", $organizer);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Organizador no encontrado');
}

$user = $result->fetch_assoc();
if (!in_array($user['role'], ['admin', 'profesor'])) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Solo administradores y profesores pueden crear eventos');
}
$stmt->close();

// Insertar el evento
$stmt = $conn->prepare("
    INSERT INTO events (title, description, event_date, event_time, location, organizer, target_audience) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
");
$stmt->bind_param("sssssss", $title, $description, $event_date, $event_time, $location, $organizer, $target_audience);

if (!$stmt->execute()) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Error al crear el evento');
}

$event_id = $conn->insert_id;
$stmt->close();

// Registrar actividad
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
logActivity($conn, $organizer, 'add_event', "Evento creado: $title", $ip);

$conn->close();

sendResponse(true, 'Evento creado exitosamente', [
    'event_id' => $event_id,
    'title' => $title,
    'event_date' => $event_date
]);
?>