<?php
$host = '127.0.0.1';  // o la IP/host de tu BD (ej: localhost, o la del hosting)
$user = 'root';    // usuario de MySQL del servidor
$pass = '';   // contraseña de MySQL
$dbname = 'comentarios';   // nombre de la base de datos

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    die("Error de conexión: " . $conn->connect_error);
}

$conn->set_charset("utf8mb4");


/* En el servidor, una sola vez:
solo crea la BD  en el php myadmin, 

Entra a http://tu-dominio.com/name_de_la_carpeta/setup.php entra en el navegador; 
para crear los campos de la tablas de la base de datos

deveria salir algo como esto:
Probando conexiones...
Conectado via: localhost
OK - Base de datos y tablas creadas correctamente.

*/