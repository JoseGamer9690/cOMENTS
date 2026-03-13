<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config.php';

$resultado = $conn->query("SELECT id, nombre FROM supervisores ORDER BY nombre ASC");

$supervisores = [];
if ($resultado) {
    while ($fila = $resultado->fetch_assoc()) {
        $supervisores[] = $fila;
    }
}

echo json_encode(['ok' => true, 'supervisores' => $supervisores]);
$conn->close();
