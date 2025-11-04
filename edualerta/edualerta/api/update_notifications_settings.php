<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Método no permitido');
}

$data = json_decode(file_get_contents('php://input'), true);

// Validar datos recibidos
if (!isset($data['user_email'])) {
    sendResponse(false, 'Email de usuario es requerido');
}

$user_email = trim($data['user_email']);
$email_notifications = isset($data['email_notifications']) ? (int)$data['email_notifications'] : 1;
$push_notifications = isset($data['push_notifications']) ? (int)$data['push_notifications'] : 1;
$announcement_notifications = isset($data['announcement_notifications']) ? (int)$data['announcement_notifications'] : 1;
$grade_notifications = isset($data['grade_notifications']) ? (int)$data['grade_notifications'] : 1;
$event_notifications = isset($data['event_notifications']) ? (int)$data['event_notifications'] : 1;

$conn = getConnection();

// Verificar que el usuario existe
$stmt = $conn->prepare("SELECT email FROM users WHERE email = ?");
$stmt->bind_param("s", $user_email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Usuario no encontrado');
}
$stmt->close();

// Verificar si ya existe configuración
$stmt = $conn->prepare("SELECT user_email FROM notifications_settings WHERE user_email = ?");
$stmt->bind_param("s", $user_email);
$stmt->execute();
$result = $stmt->get_result();
$exists = $result->num_rows > 0;
$stmt->close();

if ($exists) {
    // Actualizar configuración existente
    $stmt = $conn->prepare("
        UPDATE notifications_settings 
        SET email_notifications = ?, 
            push_notifications = ?, 
            announcement_notifications = ?, 
            grade_notifications = ?, 
            event_notifications = ?
        WHERE user_email = ?
    ");
    $stmt->bind_param("iiiis", $email_notifications, $push_notifications, $announcement_notifications, $grade_notifications, $event_notifications, $user_email);
} else {
    // Insertar nueva configuración
    $stmt = $conn->prepare("
        INSERT INTO notifications_settings 
        (user_email, email_notifications, push_notifications, announcement_notifications, grade_notifications, event_notifications) 
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    $stmt->bind_param("siiii", $user_email, $email_notifications, $push_notifications, $announcement_notifications, $grade_notifications, $event_notifications);
}

if (!$stmt->execute()) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Error al actualizar configuración de notificaciones');
}

$stmt->close();

// Registrar actividad
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
logActivity($conn, $user_email, 'update_notifications', 'Configuración de notificaciones actualizada', $ip);

$conn->close();

sendResponse(true, 'Configuración de notificaciones actualizada exitosamente', [
    'email_notifications' => $email_notifications,
    'push_notifications' => $push_notifications,
    'announcement_notifications' => $announcement_notifications,
    'grade_notifications' => $grade_notifications,
    'event_notifications' => $event_notifications
]);
?>