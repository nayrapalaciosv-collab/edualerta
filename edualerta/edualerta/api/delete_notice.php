<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Método no permitido');
}

$user_email = $_GET['user_email'] ?? '';
$user_grade = $_GET['grade'] ?? '';
$filter = $_GET['filter'] ?? 'all';

if (empty($user_email)) {
    sendResponse(false, 'Email de usuario es requerido');
}

$conn = getConnection();

// Obtener datos del usuario
$stmt_user = $conn->prepare("SELECT grade, role FROM users WHERE email = ?");
$stmt_user->bind_param("s", $user_email);
$stmt_user->execute();
$user_result = $stmt_user->get_result();
$user_data = $user_result->fetch_assoc();
$stmt_user->close();

if (!$user_data) {
    $conn->close();
    sendResponse(false, 'Usuario no encontrado');
}

// Si no se pasó el grado, usar el de la BD
if (empty($user_grade)) {
    $user_grade = $user_data['grade'] ?? '';
}

$user_role = $user_data['role'];

// Construir query según filtro
switch ($filter) {
    case 'grade':
        // AULAS: Solo anuncios del grado específico
        if (empty($user_grade)) {
            $conn->close();
            sendResponse(false, 'Grado es requerido para este filtro');
        }
        
        $query = "SELECT a.*, 
                  COALESCE((SELECT 1 FROM favorites WHERE announcement_id = a.id AND user_email = ? LIMIT 1), 0) as is_favorite
                  FROM announcements a
                  WHERE a.target = ?
                  ORDER BY a.created_at DESC";
        
        $stmt = $conn->prepare($query);
        $stmt->bind_param("ss", $user_email, $user_grade);
        break;
        
    case 'institution':
        // INSTITUCIÓN: Solo "Toda la Institucion"
        $target = 'Toda la Institucion';
        $query = "SELECT a.*, 
                  COALESCE((SELECT 1 FROM favorites WHERE announcement_id = a.id AND user_email = ? LIMIT 1), 0) as is_favorite
                  FROM announcements a
                  WHERE a.target = ?
                  ORDER BY a.created_at DESC";
        
        $stmt = $conn->prepare($query);
        $stmt->bind_param("ss", $user_email, $target);
        break;
        
    default: // HOME - anuncios recientes
        if (empty($user_grade)) {
            // Sin grado: solo institucionales
            $target = 'Toda la Institucion';
            $query = "SELECT a.*, 
                      COALESCE((SELECT 1 FROM favorites WHERE announcement_id = a.id AND user_email = ? LIMIT 1), 0) as is_favorite
                      FROM announcements a
                      WHERE a.target = ?
                      ORDER BY a.created_at DESC
                      LIMIT 20";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param("ss", $user_email, $target);
        } else {
            // Con grado: su grado + institucionales
            $query = "SELECT a.*, 
                      COALESCE((SELECT 1 FROM favorites WHERE announcement_id = a.id AND user_email = ? LIMIT 1), 0) as is_favorite
                      FROM announcements a
                      WHERE a.target = ? OR a.target = 'Toda la Institucion'
                      ORDER BY a.created_at DESC
                      LIMIT 20";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param("ss", $user_email, $user_grade);
        }
}

$stmt->execute();
$result = $stmt->get_result();

$announcements = [];
while ($row = $result->fetch_assoc()) {
    // Compatibilidad con frontend
    $row['text'] = $row['content'];
    $row['title'] = mb_substr($row['content'], 0, 50);
    $announcements[] = $row;
}

$stmt->close();
$conn->close();

sendResponse(true, 'Anuncios obtenidos exitosamente', $announcements);
?>