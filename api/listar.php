<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config.php';

$sql = "SELECT o.id, o.tipo, o.turno, s.nombre AS supervisor, o.opinion, o.fecha
        FROM opiniones o
        INNER JOIN supervisores s ON o.supervisor_id = s.id
        ORDER BY o.fecha DESC";

$resultado = $conn->query($sql);

$opiniones = [];
if ($resultado) {
    while ($fila = $resultado->fetch_assoc()) {
        $opiniones[] = $fila;
    }
    echo json_encode(['ok' => true, 'opiniones' => $opiniones]);
} else {
    echo json_encode(['ok' => false, 'mensaje' => 'Error al consultar las opiniones.']);
}

$conn->close();
