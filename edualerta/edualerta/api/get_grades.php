<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Método no permitido');
}

// Obtener email del parámetro GET
if (!isset($_GET['email'])) {
    sendResponse(false, 'Email es requerido');
}

$email = trim($_GET['email']);
$conn = getConnection();

// Verificar que el usuario existe
$stmt = $conn->prepare("SELECT email FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    sendResponse(false, 'Usuario no encontrado');
}
$stmt->close();

// Obtener calificaciones del estudiante
$stmt = $conn->prepare("
    SELECT 
        id,
        subject,
        grade_value,
        period,
        teacher_name,
        comments,
        created_at,
        updated_at
    FROM grades
    WHERE student_email = ?
    ORDER BY period DESC, subject ASC
");

$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

$grades = [];
while ($row = $result->fetch_assoc()) {
    $grades[] = $row;
}

$stmt->close();

// Calcular promedio general
$total_grades = count($grades);
$average = 0;
if ($total_grades > 0) {
    $sum = array_sum(array_column($grades, 'grade_value'));
    $average = round($sum / $total_grades, 2);
}

// Registrar actividad
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
logActivity($conn, $email, 'view_grades', 'Calificaciones consultadas', $ip);

$conn->close();

sendResponse(true, 'Calificaciones obtenidas exitosamente', [
    'grades' => $grades,
    'total' => $total_grades,
    'average' => $average
]);
?>