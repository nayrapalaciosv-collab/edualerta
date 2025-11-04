<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Método no permitido');
}

$data = json_decode(file_get_contents('php://input'), true);

$user_email = $data['user_email'] ?? '';
$announcement_id = $data['announcement_id'] ?? '';

if (empty($user_email) || empty($announcement_id)) {
    sendResponse(false, 'Email de usuario y ID de anuncio son requeridos');
}

$conn = getConnection();

$stmt = $conn->prepare("SELECT id FROM favorites WHERE user_email = ? AND announcement_id = ?");
$stmt->bind_param("si", $user_email, $announcement_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $stmt->close();
    
    $stmt = $conn->prepare("DELETE FROM favorites WHERE user_email = ? AND announcement_id = ?");
    $stmt->bind_param("si", $user_email, $announcement_id);
    
    if ($stmt->execute()) {
        $stmt->close();
        $conn->close();
        sendResponse(true, 'Anuncio eliminado de favoritos', ['action' => 'removed']);
    } else {
        $stmt->close();
        $conn->close();
        sendResponse(false, 'Error al eliminar de favoritos');
    }
} else {
    $stmt->close();
    
    $stmt = $conn->prepare("INSERT INTO favorites (user_email, announcement_id) VALUES (?, ?)");
    $stmt->bind_param("si", $user_email, $announcement_id);
    
    if ($stmt->execute()) {
        $stmt->close();
        
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        logActivity($conn, $user_email, 'agregar_favorito', "Anuncio #$announcement_id agregado a favoritos", $ip);
        
        $conn->close();
        sendResponse(true, 'Anuncio agregado a favoritos', ['action' => 'added']);
    } else {
        $stmt->close();
        $conn->close();
        sendResponse(false, 'Error al agregar a favoritos');
    }
}
?>