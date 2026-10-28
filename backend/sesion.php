<?php
header("Content-Type: application/json; charset=UTF-8");
session_start();

if (!isset($_SESSION["id_usuario"])) {
    echo json_encode(["activa" => false]);
    exit;
}

echo json_encode([
    "activa" => true,
    "usuario" => [
        "id_usuario" => $_SESSION["id_usuario"],
        "nombre"     => $_SESSION["nombre"],
        "usuario"    => $_SESSION["usuario"],
        "rol"        => $_SESSION["rol"]
    ]
]);
?>