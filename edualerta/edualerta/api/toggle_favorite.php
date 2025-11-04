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
    sendResponse(false, 'Email y ID de anuncio son requeridos');
}

$conn = getConnection();

// Verificar si ya existe el favorito
$stmt_check = $conn->prepare("SELECT id FROM favorites WHERE user_email = ? AND announcement_id = ?");
$stmt_check->bind_param("si", $user_email, $announcement_id);
$stmt_check->execute();
$result = $stmt_check->get_result();

if ($result->num_rows > 0) {
    // Ya existe, eliminar
    $stmt_check->close();
    $stmt_delete = $conn->prepare("DELETE FROM favorites WHERE user_email = ? AND announcement_id = ?");
    $stmt_delete->bind_param("si", $user_email, $announcement_id);
    $stmt_delete->execute();
    $stmt_delete->close();
    $conn->close();
    sendResponse(true, 'Favorito eliminado', ['action' => 'removed']);
} else {
    // No existe, agregar
    $stmt_check->close();
    $stmt_insert = $conn->prepare("INSERT INTO favorites (user_email, announcement_id) VALUES (?, ?)");
    $stmt_insert->bind_param("si", $user_email, $announcement_id);
    $stmt_insert->execute();
    $stmt_insert->close();
    $conn->close();
    sendResponse(true, 'Favorito agregado', ['action' => 'added']);
}
?>