<?php
require_once '../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    die(json_encode(['success' => false, 'message' => 'Método no permitido']));
}

$data = json_decode(file_get_contents('php://input'), true);
$email = $data['email'] ?? '';

if (empty($email)) {
    die(json_encode(['success' => false, 'message' => 'Email es obligatorio']));
}

$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$email]);

if (!$stmt->fetch()) {
    die(json_encode(['success' => false, 'message' => 'Email no encontrado']));
}

$token = bin2hex(random_bytes(32));
$expires = date('Y-m-d H:i:s', strtotime('+1 hour'));

$stmt = $pdo->prepare("INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)");
$stmt->execute([$email, $token, $expires]);

// Aquí enviarías el email con el token
// mail($email, 'Recuperación de contraseña', 'Token: ' . $token);

echo json_encode(['success' => true, 'message' => 'Enlace de recuperación enviado', 'token' => $token]);
?>