<?php
ini_set('max_execution_time', 10);

echo "Probando conexiones...<br>";
flush();

$hosts = ['localhost', '127.0.0.1', '::1'];
$connected = false;
$conn = null;
$hostUsado = '';

foreach ($hosts as $h) {
    $c = mysqli_init();
    $c->options(MYSQLI_OPT_CONNECT_TIMEOUT, 3);
    if (@$c->real_connect($h, 'root', '', '', 3306)) {
        $conn = $c;
        $hostUsado = $h;
        $connected = true;
        break;
    }
    $c->close();
}

if (!$connected) {
    die("ERROR: No se pudo conectar a MySQL en ningún host.");
}

echo "Conectado via: " . $hostUsado . "<br>";

$conn->set_charset("utf8mb4");
$conn->query("CREATE DATABASE IF NOT EXISTS comentarios CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
$conn->select_db('comentarios');

$conn->query("CREATE TABLE IF NOT EXISTS supervisores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    fecha_alta DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB");

$conn->query("CREATE TABLE IF NOT EXISTS opiniones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('bueno','malo') NOT NULL DEFAULT 'bueno',
    turno ENUM('A','B','C','D') NOT NULL,
    supervisor_id INT NOT NULL,
    opinion TEXT NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supervisor_id) REFERENCES supervisores(id) ON DELETE CASCADE
) ENGINE=InnoDB");

$col = $conn->query("SHOW COLUMNS FROM opiniones LIKE 'tipo'");
if ($col->num_rows === 0) {
    $conn->query("ALTER TABLE opiniones ADD COLUMN tipo ENUM('bueno','malo') NOT NULL DEFAULT 'bueno' AFTER id");
    echo "Columna 'tipo' agregada.<br>";
}

echo "OK - Base de datos y tablas creadas correctamente.";
$conn->close();
