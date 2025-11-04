<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Método no permitido');
}

$conn = getConnection();

// Obtener toda la información de la institución
$query = "
    SELECT 
        id,
        name,
        address,
        phone,
        email,
        website,
        principal_name,
        description,
        logo_url,
        created_at,
        updated_at
    FROM institution_info
    ORDER BY id DESC
    LIMIT 1
";

$result = $conn->query($query);

if ($result->num_rows === 0) {
    $conn->close();
    sendResponse(false, 'Información de la institución no encontrada');
}

$info = $result->fetch_assoc();
$conn->close();

sendResponse(true, 'Información obtenida exitosamente', $info);
?>