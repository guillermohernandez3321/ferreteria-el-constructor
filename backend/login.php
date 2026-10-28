<?php

// ==========================================
// CONFIGURACIÓN DE RESPUESTA JSON
// ==========================================

header("Content-Type: application/json; charset=UTF-8");


// ==========================================
// CONEXIÓN CON MYSQL
// ==========================================

require_once "conexion.php";


// ==========================================
// RECIBIR DATOS DEL LOGIN
// ==========================================

$datos = json_decode(
    file_get_contents("php://input"),
    true
);


// ==========================================
// VERIFICAR DATOS
// ==========================================

if (
    !$datos ||
    !isset($datos["usuario"]) ||
    !isset($datos["clave"])
) {

    echo json_encode([
        "exito" => false,
        "mensaje" => "Datos incompletos."
    ]);

    exit;
}


$usuario = trim($datos["usuario"]);
$clave = $datos["clave"];


// ==========================================
// BUSCAR USUARIO
// ==========================================

$sql = "SELECT id_usuario, nombre, usuario, password, rol, estado
        FROM usuarios
        WHERE usuario = ?
        LIMIT 1";


$stmt = $conexion->prepare($sql);


if (!$stmt) {

    echo json_encode([
        "exito" => false,
        "mensaje" => "Error al preparar la consulta."
    ]);

    exit;
}


$stmt->bind_param(
    "s",
    $usuario
);


$stmt->execute();

$resultado = $stmt->get_result();


// ==========================================
// VERIFICAR SI EXISTE
// ==========================================

if ($resultado->num_rows === 0) {

    echo json_encode([
        "exito" => false,
        "mensaje" => "Usuario o contraseña incorrectos."
    ]);

    exit;
}


$usuarioEncontrado = $resultado->fetch_assoc();

// ==========================================
// VERIFICAR CONTRASEÑA
// ==========================================

// Las contraseñas están cifradas con password_hash(),
// por eso se comparan con password_verify().

if (!password_verify($clave, $usuarioEncontrado["password"])) {

    echo json_encode([
        "exito" => false,
        "mensaje" => "Usuario o contraseña incorrectos."
    ]);

    exit;
}


// ==========================================
// VERIFICAR ESTADO
// ==========================================

if ($usuarioEncontrado["estado"] !== "Activo") {

    echo json_encode([
        "exito" => false,
        "mensaje" => "El usuario está inactivo."
    ]);

    exit;
}




// ==========================================
// GUARDAR SESIÓN EN EL SERVIDOR
// ==========================================

session_start();
session_regenerate_id(true);

$_SESSION["id_usuario"] = $usuarioEncontrado["id_usuario"];
$_SESSION["nombre"]     = $usuarioEncontrado["nombre"];
$_SESSION["usuario"]    = $usuarioEncontrado["usuario"];
$_SESSION["rol"]        = $usuarioEncontrado["rol"];


echo json_encode([

    "exito" => true,

    "mensaje" => "Inicio de sesión correcto.",

    "usuario" => [

        "id_usuario" => $usuarioEncontrado["id_usuario"],

        "nombre" => $usuarioEncontrado["nombre"],

        "usuario" => $usuarioEncontrado["usuario"],

        "rol" => $usuarioEncontrado["rol"],

        "estado" => $usuarioEncontrado["estado"]

    ]

]);


// ==========================================
// CERRAR
// ==========================================

$stmt->close();
$conexion->close();

?>
