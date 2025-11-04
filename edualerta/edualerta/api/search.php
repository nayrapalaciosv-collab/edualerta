<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Método no permitido');
}

$query = $_GET['q'] ?? '';
$user_email = $_GET['user_email'] ?? '';

if (empty($query)) {
    sendResponse(false, 'Query de búsqueda es requerido');
}

if (empty($user_email)) {
    sendResponse(false, 'Email de usuario es requerido');
}

$conn = getConnection();

// Buscar en título y contenido
$search_term = '%' . $query . '%';

$sql = "SELECT a.*, 
        COALESCE((SELECT 1 FROM favorites WHERE announcement_id = a.id AND user_email = ? LIMIT 1), 0) as is_favorite
        FROM announcements a
        WHERE (a.content LIKE ? OR a.title LIKE ?)
        AND a.status = 'published'
        ORDER BY a.created_at DESC
        LIMIT 20";

$stmt = $conn->prepare($sql);
$stmt->bind_param("sss", $user_email, $search_term, $search_term);
$stmt->execute();
$result = $stmt->get_result();

$results = [];
while ($row = $result->fetch_assoc()) {
    $row['title'] = $row['title'] ?: mb_substr($row['content'], 0, 50);
    $results[] = $row;
}

$stmt->close();
$conn->close();

sendResponse(true, 'Resultados de búsqueda obtenidos', $results);
?>