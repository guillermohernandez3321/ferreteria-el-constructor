
<?php

// ==========================================
// CONEXIÓN CON MYSQL
// ==========================================

$servidor = "localhost";
$usuario = "root";
$password = "TU_CONTRASEÑA_AQUÍ";
$baseDatos = "gestion_ferreteria";


// ==========================================
// CREAR CONEXIÓN
// ==========================================

$conexion = new mysqli(
    $servidor,
    $usuario,
    $password,
    $baseDatos
);


// ==========================================
// COMPROBAR CONEXIÓN
// ==========================================

if ($conexion->connect_error) {

    die(
        "Error de conexión con MySQL: " .
        $conexion->connect_error
    );
}


// ==========================================
// CONFIGURACIÓN DE CARACTERES
// ==========================================

$conexion->set_charset("utf8mb4");

?>
