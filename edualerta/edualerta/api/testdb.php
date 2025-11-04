<?php
$conn = new mysqli('localhost', 'root', '', 'edualerta');
if ($conn->connect_error) {
    die(json_encode(['error' => 'No conecta: ' . $conn->connect_error]));
}
echo json_encode(['success' => 'Conectado a BD', 'database' => 'edualerta']);
$conn->close();
?>