<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json; charset=utf-8');

try {
    // Verificar método POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(['success' => false, 'message' => 'Método no permitido']);
        exit;
    }

    // Conectar a la base de datos
    $conn = new mysqli('localhost', 'root', '', 'edualerta');
    
    if ($conn->connect_error) {
        throw new Exception('Error de conexión: ' . $conn->connect_error);
    }
    
    $conn->set_charset("utf8mb4");

    // Leer JSON del body
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);

    if (!$data) {
        throw new Exception('Datos JSON inválidos: ' . json_last_error_msg());
    }

    $title = $data['title'] ?? '';
    $content = $data['content'] ?? '';
    $target = $data['target'] ?? 'Toda la Institucion';
    $author_email = $data['author_email'] ?? '';
    $author_name = $data['author_name'] ?? '';

    if (empty($title)) {
        throw new Exception('El título del anuncio es obligatorio');
    }

    if (empty($content)) {
        throw new Exception('El contenido del anuncio es obligatorio');
    }

    // Verificar si la tabla tiene columna 'title'
    $check_column = $conn->query("SHOW COLUMNS FROM announcements LIKE 'title'");
    
    if ($check_column->num_rows == 0) {
        // Agregar columna title si no existe
        $conn->query("ALTER TABLE announcements ADD COLUMN title VARCHAR(255) DEFAULT NULL AFTER id");
    }

    // Insertar en la base de datos
    $stmt = $conn->prepare("INSERT INTO announcements (title, content, target, author_email, author_name) VALUES (?, ?, ?, ?, ?)");
    
    if (!$stmt) {
        throw new Exception('Error al preparar consulta: ' . $conn->error);
    }
    
    $stmt->bind_param("sssss", $title, $content, $target, $author_email, $author_name);
    
    if (!$stmt->execute()) {
        throw new Exception('Error al ejecutar: ' . $stmt->error);
    }

    echo json_encode([
        'success' => true,
        'message' => 'Anuncio publicado correctamente',
        'id' => $stmt->insert_id
    ]);

    $stmt->close();
    $conn->close();

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>