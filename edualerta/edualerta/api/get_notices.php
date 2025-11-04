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

if (empty($user_grade)) {
    $user_grade = $user_data['grade'] ?? '';
}

switch ($filter) {
    case 'grade':
        if (empty($user_grade)) {
            $conn->close();
            sendResponse(false, 'Grado es requerido para este filtro');
        }
        
        $query = "SELECT a.*, a.author_email as created_by,
                  COALESCE((SELECT 1 FROM favorites WHERE announcement_id = a.id AND user_email = ? LIMIT 1), 0) as is_favorite
                  FROM announcements a
                  WHERE a.target = ?
                  ORDER BY a.created_at DESC";
        
        $stmt = $conn->prepare($query);
        $stmt->bind_param("ss", $user_email, $user_grade);
        break;
        
    case 'institution':
        $target = 'Toda la Institucion';
        $query = "SELECT a.*, a.author_email as created_by,
                  COALESCE((SELECT 1 FROM favorites WHERE announcement_id = a.id AND user_email = ? LIMIT 1), 0) as is_favorite
                  FROM announcements a
                  WHERE a.target = ?
                  ORDER BY a.created_at DESC";
        
        $stmt = $conn->prepare($query);
        $stmt->bind_param("ss", $user_email, $target);
        break;
    
    case 'groups_only':
        // NUEVO: Para personal - solo anuncios de grupos específicos (NO "Toda la Institución")
        $query = "SELECT a.*, a.author_email as created_by,
                  COALESCE((SELECT 1 FROM favorites WHERE announcement_id = a.id AND user_email = ? LIMIT 1), 0) as is_favorite
                  FROM announcements a
                  WHERE a.author_email = ?
                  AND a.target != 'Toda la Institucion'
                  AND a.target != 'Toda la Institución'
                  AND a.target IS NOT NULL
                  AND a.target != ''
                  ORDER BY a.created_at DESC";
        
        $stmt = $conn->prepare($query);
        $stmt->bind_param("ss", $user_email, $user_email);
        break;
        
    default:
        if (empty($user_grade)) {
            $target = 'Toda la Institucion';
            $query = "SELECT a.*, a.author_email as created_by,
                      COALESCE((SELECT 1 FROM favorites WHERE announcement_id = a.id AND user_email = ? LIMIT 1), 0) as is_favorite
                      FROM announcements a
                      WHERE a.target = ?
                      ORDER BY a.created_at DESC
                      LIMIT 20";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param("ss", $user_email, $target);
        } else {
            $query = "SELECT a.*, a.author_email as created_by,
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
    // ✅ CORREGIDO: Solo agregar 'text' como alias de 'content', NO sobrescribir 'title'
    $row['text'] = $row['content'];
    // El campo 'title' ya viene de la base de datos, no lo modificamos
    $announcements[] = $row;
}

$stmt->close();
$conn->close();

sendResponse(true, 'Anuncios obtenidos exitosamente', $announcements);
?>