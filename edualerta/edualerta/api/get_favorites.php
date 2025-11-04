<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Método no permitido');
}

$user_email = $_GET['user_email'] ?? '';

if (empty($user_email)) {
    sendResponse(false, 'Email de usuario es requerido');
}

$conn = getConnection();

$stmt = $conn->prepare("
    SELECT a.* 
    FROM announcements a
    INNER JOIN favorites f ON a.id = f.announcement_id
    WHERE f.user_email = ?
    ORDER BY f.created_at DESC
");

$stmt->bind_param("s", $user_email);
$stmt->execute();
$result = $stmt->get_result();

$favorites = [];
while ($row = $result->fetch_assoc()) {
    $favorites[] = $row;
}

$stmt->close();
$conn->close();

sendResponse(true, 'Favoritos obtenidos exitosamente', ['favorites' => $favorites]);
?>