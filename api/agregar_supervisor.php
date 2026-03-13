<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$nombre = trim($input['nombre'] ?? '');

if ($nombre === '') {
    echo json_encode(['ok' => false, 'mensaje' => 'El nombre del supervisor es obligatorio.']);
    exit;
}

$check = $conn->prepare("SELECT id FROM supervisores WHERE nombre = ?");
$check->bind_param("s", $nombre);
$check->execute();
if ($check->get_result()->num_rows > 0) {
    echo json_encode(['ok' => false, 'mensaje' => 'Ya existe un supervisor con ese nombre.']);
    $check->close();
    $conn->close();
    exit;
}
$check->close();

$stmt = $conn->prepare("INSERT INTO supervisores (nombre) VALUES (?)");
$stmt->bind_param("s", $nombre);

if ($stmt->execute()) {
    echo json_encode(['ok' => true, 'mensaje' => 'Supervisor agregado correctamente.', 'id' => $stmt->insert_id]);
} else {
    echo json_encode(['ok' => false, 'mensaje' => 'Error al agregar el supervisor.']);
}

$stmt->close();
$conn->close();
