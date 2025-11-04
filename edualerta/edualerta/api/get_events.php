<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Método no permitido');
}

$conn = getConnection();

// Parámetros opcionales para filtrar
$user_email = isset($_GET['email']) ? trim($_GET['email']) : null;
$upcoming_only = isset($_GET['upcoming']) ? $_GET['upcoming'] === 'true' : false;

// Base de la consulta
$query = "
    SELECT 
        id,
        title,
        description,
        event_date,
        event_time,
        location,
        organizer,
        target_audience,
        created_at
    FROM events
    WHERE 1=1
";

$params = [];
$types = '';

// Filtrar solo eventos futuros
if ($upcoming_only) {
    $query .= " AND event_date >= CURDATE()";
}

// Filtrar por audiencia objetivo (si se proporciona email)
if ($user_email) {
    $stmt = $conn->prepare("SELECT role, grade FROM users WHERE email = ?");
    $stmt->bind_param("s", $user_email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        $user = $result->fetch_assoc();
        $query .= " AND (target_audience = 'todos' OR target_audience = ? OR target_audience = ?)";
        $params[] = $user['role'];
        $params[] = $user['grade'];
        $types .= 'ss';
    }
    $stmt->close();
}

$query .= " ORDER BY event_date ASC, event_time ASC";

// Preparar y ejecutar la consulta
if (!empty($params)) {
    $stmt = $conn->prepare($query);
    $stmt->bind_param($types, ...$params);
} else {
    $stmt = $conn->prepare($query);
}

$stmt->execute();
$result = $stmt->get_result();

$events = [];
while ($row = $result->fetch_assoc()) {
    $events[] = $row;
}

$stmt->close();
$conn->close();

sendResponse(true, 'Eventos obtenidos exitosamente', [
    'events' => $events,
    'total' => count($events)
]);
?>