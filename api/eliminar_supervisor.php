<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$id = intval($input['id'] ?? 0);

if ($id <= 0) {
    echo json_encode(['ok' => false, 'mensaje' => 'ID de supervisor no válido.']);
    exit;
}

$stmt = $conn->prepare("DELETE FROM supervisores WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute() && $stmt->affected_rows > 0) {
    echo json_encode(['ok' => true, 'mensaje' => 'Supervisor eliminado correctamente.']);
} else {
    echo json_encode(['ok' => false, 'mensaje' => 'No se pudo eliminar el supervisor.']);
}

$stmt->close();
$conn->close();
