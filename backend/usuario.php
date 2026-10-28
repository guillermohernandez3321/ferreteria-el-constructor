<?php

// ==========================================
// CONFIGURACIÓN
// ==========================================

header("Content-Type: application/json; charset=UTF-8");

require_once "conexion.php";
require_once "seguridad.php";

requerirRol(["Administrador"]);


// ==========================================
// RECIBIR ACCIÓN
// ==========================================

$accion = $_POST["accion"] ?? $_GET["accion"] ?? "";


// ==========================================
// GUARDAR USUARIO
// ==========================================

if ($accion === "guardar") {

    $nombre = trim($_POST["nombre"] ?? "");
    $usuario = trim($_POST["usuario"] ?? "");
    $password = ($_POST["password"] ?? "");
    $rol = trim($_POST["rol"] ?? "");
    $estado = trim($_POST["estado"] ?? "");


    // ==========================================
    // VALIDAR CAMPOS
    // ==========================================

    if (
        $nombre === "" ||
        $usuario === "" ||
        $password === "" ||
        $rol === "" ||
        $estado === ""
    ) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Todos los campos son obligatorios."
        ]);

        exit;
    }


    // ==========================================
    // VERIFICAR USUARIO EXISTENTE
    // ==========================================

    $sql = "SELECT id_usuario
            FROM usuarios
            WHERE usuario = ?
            LIMIT 1";

    $stmt = $conexion->prepare($sql);

    $stmt->bind_param("s", $usuario);

    $stmt->execute();

    $resultado = $stmt->get_result();


    if ($resultado->num_rows > 0) {

        echo json_encode([
            "success" => false,
            "mensaje" => "El nombre de usuario ya existe."
        ]);

        exit;
    }


    // ==========================================
    // INSERTAR USUARIO
    // ==========================================

    $sql = "INSERT INTO usuarios
        (nombre, usuario, password, rol, estado)
        VALUES (?, ?, ?, ?, ?)";

    $passwordCifrada = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $conexion->prepare($sql);

    $stmt->bind_param(
        "sssss",
        $nombre,
        $usuario,
        $passwordCifrada,
        $rol,
        $estado
    );


    if ($stmt->execute()) {

        echo json_encode([
            "success" => true,
            "mensaje" => "Usuario registrado correctamente."
        ]);

    } else {

        echo json_encode([
            "success" => false,
            "mensaje" => "No se pudo registrar el usuario."
        ]);
    }

    exit;
}


// ==========================================
// CONSULTAR USUARIOS
// ==========================================

if ($accion === "consultar") {

    $buscar = trim($_GET["buscar"] ?? "");


    if ($buscar !== "") {

        $sql = "SELECT
                    id_usuario,
                    nombre,
                    usuario,
                    rol,
                    estado
                FROM usuarios
                WHERE nombre LIKE ?
                   OR usuario LIKE ?
                ORDER BY id_usuario DESC";

        $stmt = $conexion->prepare($sql);

        $busqueda = "%" . $buscar . "%";

        $stmt->bind_param(
            "ss",
            $busqueda,
            $busqueda
        );

    } else {

        $sql = "SELECT
                    id_usuario,
                    nombre,
                    usuario,
                    rol,
                    estado
                FROM usuarios
                ORDER BY id_usuario DESC";

        $stmt = $conexion->prepare($sql);
    }


    $stmt->execute();

    $resultado = $stmt->get_result();

    $usuarios = [];


    while ($fila = $resultado->fetch_assoc()) {

        $usuarios[] = $fila;
    }


    echo json_encode([
        "success" => true,
        "usuarios" => $usuarios
    ]);

    exit;
}


// ==========================================
// EDITAR USUARIO
// ==========================================

if ($accion === "editar") {

    $id = filter_var(
        $_POST["id_usuario"] ?? null,
        FILTER_VALIDATE_INT
    );

    $nombre   = trim($_POST["nombre"] ?? "");
    $rol      = trim($_POST["rol"] ?? "");
    $estado   = trim($_POST["estado"] ?? "");
    $password = $_POST["password"] ?? "";   // opcional


    // Validar datos
    if (!$id || $id < 1 || $nombre === "") {

        echo json_encode([
            "success" => false,
            "mensaje" => "Los datos del usuario no son válidos."
        ]);

        exit;
    }

    if (
        !in_array($rol, ["Administrador", "Tecnico", "Operativo"], true) ||
        !in_array($estado, ["Activo", "Inactivo"], true)
    ) {

        echo json_encode([
            "success" => false,
            "mensaje" => "El rol o el estado no son válidos."
        ]);

        exit;
    }


    // Un administrador no puede quitarse su propio acceso
    if (
        $id === (int)$_SESSION["id_usuario"] &&
        ($rol !== "Administrador" || $estado !== "Activo")
    ) {

        echo json_encode([
            "success" => false,
            "mensaje" => "No puedes quitarte el rol de Administrador ni desactivar tu propia cuenta."
        ]);

        exit;
    }


    // Guardar los cambios
    if ($password !== "") {

        $passwordCifrada = password_hash($password, PASSWORD_DEFAULT);

        $stmt = $conexion->prepare(
            "UPDATE usuarios
             SET nombre = ?, rol = ?, estado = ?, password = ?
             WHERE id_usuario = ?"
        );

        $stmt->bind_param(
            "ssssi",
            $nombre,
            $rol,
            $estado,
            $passwordCifrada,
            $id
        );

    } else {

        $stmt = $conexion->prepare(
            "UPDATE usuarios
             SET nombre = ?, rol = ?, estado = ?
             WHERE id_usuario = ?"
        );

        $stmt->bind_param(
            "sssi",
            $nombre,
            $rol,
            $estado,
            $id
        );
    }


    if ($stmt->execute()) {

        echo json_encode([
            "success" => true,
            "mensaje" => $stmt->affected_rows > 0
                ? "Usuario actualizado correctamente."
                : "No se detectaron cambios."
        ]);

    } else {

        echo json_encode([
            "success" => false,
            "mensaje" => "No se pudo actualizar el usuario."
        ]);
    }

    exit;
}



// ==========================================
// ACCIÓN NO VÁLIDA
// ==========================================

echo json_encode([
    "success" => false,
    "mensaje" => "Acción no válida."
]);

?>