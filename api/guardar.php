<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$tipo = trim($input['tipo'] ?? '');
$turno = trim($input['turno'] ?? '');
$supervisor_id = intval($input['supervisor_id'] ?? 0);
$opinion = trim($input['opinion'] ?? '');

if ($tipo === '' || $turno === '' || $supervisor_id <= 0 || $opinion === '') {
    echo json_encode(['ok' => false, 'mensaje' => 'Todos los campos son obligatorios.']);
    exit;
}

if (!in_array($tipo, ['bueno', 'malo'])) {
    echo json_encode(['ok' => false, 'mensaje' => 'Tipo de comentario no válido.']);
    exit;
}

if (!in_array($turno, ['A', 'B', 'C', 'D'])) {
    echo json_encode(['ok' => false, 'mensaje' => 'Turno no válido.']);
    exit;
}

$check = $conn->prepare("SELECT id FROM supervisores WHERE id = ?");
$check->bind_param("i", $supervisor_id);
$check->execute();
if ($check->get_result()->num_rows === 0) {
    echo json_encode(['ok' => false, 'mensaje' => 'Supervisor no válido.']);
    $check->close();
    $conn->close();
    exit;
}
$check->close();

$stmt = $conn->prepare("INSERT INTO opiniones (tipo, turno, supervisor_id, opinion) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssis", $tipo, $turno, $supervisor_id, $opinion);

if ($stmt->execute()) {
    echo json_encode(['ok' => true, 'mensaje' => '¡Opinión enviada correctamente! Gracias por tu retroalimentación.']);
} else {
    echo json_encode(['ok' => false, 'mensaje' => 'Error al guardar la opinión.']);
}

$stmt->close();
$conn->close();
