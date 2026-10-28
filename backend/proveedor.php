<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "seguridad.php";

requerirRol(["Administrador", "Tecnico"]);

require_once "conexion.php";


$accion = $_POST["accion"] ?? $_GET["accion"] ?? "";


// ==========================================
// GUARDAR PROVEEDOR
// ==========================================

if ($accion === "guardar") {

    $nombre    = trim($_POST["nombre"] ?? "");
    $nit       = trim($_POST["nit"] ?? "");
    $telefono  = trim($_POST["telefono"] ?? "");
    $correo    = trim($_POST["correo"] ?? "");
    $direccion = trim($_POST["direccion"] ?? "");

    if ($nombre === "") {

        echo json_encode([
            "success" => false,
            "mensaje" => "El nombre del proveedor es obligatorio."
        ]);

        exit;
    }

    // Longitudes máximas según la tabla proveedor
    if (
        mb_strlen($nombre) > 100 ||
        mb_strlen($nit) > 45 ||
        mb_strlen($telefono) > 45 ||
        mb_strlen($correo) > 45 ||
        mb_strlen($direccion) > 45
    ) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Alguno de los datos es demasiado largo."
        ]);

        exit;
    }

    if ($correo !== "" && !filter_var($correo, FILTER_VALIDATE_EMAIL)) {

        echo json_encode([
            "success" => false,
            "mensaje" => "El correo electrónico no es válido."
        ]);

        exit;
    }


    // No repetir proveedores activos con el mismo nombre
    $stmt = $conexion->prepare(
        "SELECT id_proveedor
         FROM proveedor
         WHERE nombre = ? AND estado = 'Activo'
         LIMIT 1"
    );

    if (!$stmt) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Error de MySQL: " . $conexion->error
        ]);

        exit;
    }

    $stmt->bind_param("s", $nombre);
    $stmt->execute();

    if ($stmt->get_result()->num_rows > 0) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Ya existe un proveedor con ese nombre."
        ]);

        exit;
    }


    // Los datos opcionales vacíos se guardan como NULL
    $nit       = $nit === "" ? null : $nit;
    $telefono  = $telefono === "" ? null : $telefono;
    $correo    = $correo === "" ? null : $correo;
    $direccion = $direccion === "" ? null : $direccion;

    $stmt = $conexion->prepare(
        "INSERT INTO proveedor (nombre, nit, telefono, correo, direccion)
         VALUES (?, ?, ?, ?, ?)"
    );

    if (!$stmt) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Error de MySQL: " . $conexion->error
        ]);

        exit;
    }

    $stmt->bind_param(
        "sssss",
        $nombre,
        $nit,
        $telefono,
        $correo,
        $direccion
    );

    if ($stmt->execute()) {

        echo json_encode([
            "success" => true,
            "mensaje" => "Proveedor registrado correctamente."
        ]);

    } else {

        echo json_encode([
            "success" => false,
            "mensaje" => "No se pudo registrar el proveedor."
        ]);
    }

    exit;
}


// ==========================================
// EDITAR PROVEEDOR
// ==========================================

if ($accion === "editar") {

    $id = filter_var($_POST["id_proveedor"] ?? null, FILTER_VALIDATE_INT);

    $nombre    = trim($_POST["nombre"] ?? "");
    $nit       = trim($_POST["nit"] ?? "");
    $telefono  = trim($_POST["telefono"] ?? "");
    $correo    = trim($_POST["correo"] ?? "");
    $direccion = trim($_POST["direccion"] ?? "");

    if (!$id || $id < 1) {

        echo json_encode([
            "success" => false,
            "mensaje" => "El proveedor seleccionado no es válido."
        ]);

        exit;
    }

    if ($nombre === "") {

        echo json_encode([
            "success" => false,
            "mensaje" => "El nombre del proveedor es obligatorio."
        ]);

        exit;
    }

    if (
        mb_strlen($nombre) > 100 ||
        mb_strlen($nit) > 45 ||
        mb_strlen($telefono) > 45 ||
        mb_strlen($correo) > 45 ||
        mb_strlen($direccion) > 45
    ) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Alguno de los datos es demasiado largo."
        ]);

        exit;
    }

    if ($correo !== "" && !filter_var($correo, FILTER_VALIDATE_EMAIL)) {

        echo json_encode([
            "success" => false,
            "mensaje" => "El correo electrónico no es válido."
        ]);

        exit;
    }

    // Que otro proveedor activo no tenga ya ese nombre
    $stmt = $conexion->prepare(
        "SELECT id_proveedor
         FROM proveedor
         WHERE nombre = ? AND estado = 'Activo' AND id_proveedor <> ?
         LIMIT 1"
    );

    if (!$stmt) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Error de MySQL: " . $conexion->error
        ]);

        exit;
    }

    $stmt->bind_param("si", $nombre, $id);
    $stmt->execute();

    if ($stmt->get_result()->num_rows > 0) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Ya existe otro proveedor con ese nombre."
        ]);

        exit;
    }

    $nit       = $nit === "" ? null : $nit;
    $telefono  = $telefono === "" ? null : $telefono;
    $correo    = $correo === "" ? null : $correo;
    $direccion = $direccion === "" ? null : $direccion;

    $stmt = $conexion->prepare(
        "UPDATE proveedor
         SET nombre = ?, nit = ?, telefono = ?, correo = ?, direccion = ?
         WHERE id_proveedor = ? AND estado = 'Activo'"
    );

    if (!$stmt) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Error de MySQL: " . $conexion->error
        ]);

        exit;
    }

    $stmt->bind_param(
        "sssssi",
        $nombre,
        $nit,
        $telefono,
        $correo,
        $direccion,
        $id
    );

    if (!$stmt->execute()) {

        echo json_encode([
            "success" => false,
            "mensaje" => "No se pudo actualizar el proveedor."
        ]);

        exit;
    }

    // Si no cambió ningún dato, MySQL reporta 0 filas: lo verificamos
    $stmt = $conexion->prepare(
        "SELECT id_proveedor FROM proveedor
         WHERE id_proveedor = ? AND estado = 'Activo' LIMIT 1"
    );

    $stmt->bind_param("i", $id);
    $stmt->execute();

    if ($stmt->get_result()->num_rows === 0) {

        echo json_encode([
            "success" => false,
            "mensaje" => "El proveedor ya no está activo."
        ]);

        exit;
    }

    echo json_encode([
        "success" => true,
        "mensaje" => "Proveedor actualizado correctamente."
    ]);

    exit;
}


// ==========================================
// DAR DE BAJA PROVEEDOR (baja lógica)
// ==========================================

if ($accion === "baja") {

    $id = filter_var($_POST["id_proveedor"] ?? null, FILTER_VALIDATE_INT);

    if (!$id || $id < 1) {

        echo json_encode([
            "success" => false,
            "mensaje" => "El proveedor seleccionado no es válido."
        ]);

        exit;
    }

    $stmt = $conexion->prepare(
        "UPDATE proveedor
         SET estado = 'Inactivo'
         WHERE id_proveedor = ? AND estado = 'Activo'"
    );

    if (!$stmt) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Error de MySQL: " . $conexion->error
        ]);

        exit;
    }

    $stmt->bind_param("i", $id);
    $stmt->execute();

    if ($stmt->affected_rows === 0) {

        echo json_encode([
            "success" => false,
            "mensaje" => "El proveedor ya estaba dado de baja o no existe."
        ]);

        exit;
    }

    echo json_encode([
        "success" => true,
        "mensaje" => "Proveedor dado de baja. Sus compras anteriores se conservan."
    ]);

    exit;
}


// ==========================================
// ACTIVAR PROVEEDOR (deshacer la baja)
// ==========================================

if ($accion === "activar") {

    $id = filter_var($_POST["id_proveedor"] ?? null, FILTER_VALIDATE_INT);

    if (!$id || $id < 1) {

        echo json_encode([
            "success" => false,
            "mensaje" => "El proveedor seleccionado no es válido."
        ]);

        exit;
    }

    // Si ya hay un proveedor activo con el mismo nombre, no se puede activar
    $stmt = $conexion->prepare(
        "SELECT p.id_proveedor
         FROM proveedor p
         INNER JOIN proveedor o
                 ON o.nombre = p.nombre
                AND o.estado = 'Activo'
                AND o.id_proveedor <> p.id_proveedor
         WHERE p.id_proveedor = ?
         LIMIT 1"
    );

    if (!$stmt) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Error de MySQL: " . $conexion->error
        ]);

        exit;
    }

    $stmt->bind_param("i", $id);
    $stmt->execute();

    if ($stmt->get_result()->num_rows > 0) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Ya hay un proveedor activo con ese nombre."
        ]);

        exit;
    }

    $stmt = $conexion->prepare(
        "UPDATE proveedor
         SET estado = 'Activo'
         WHERE id_proveedor = ? AND estado = 'Inactivo'"
    );

    if (!$stmt) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Error de MySQL: " . $conexion->error
        ]);

        exit;
    }

    $stmt->bind_param("i", $id);
    $stmt->execute();

    if ($stmt->affected_rows === 0) {

        echo json_encode([
            "success" => false,
            "mensaje" => "El proveedor ya estaba activo o no existe."
        ]);

        exit;
    }

    echo json_encode([
        "success" => true,
        "mensaje" => "Proveedor activado nuevamente."
    ]);

    exit;
}


// ==========================================
// CONSULTAR PROVEEDORES
// ==========================================

if ($accion === "consultar") {

    $buscar   = trim($_GET["buscar"] ?? "");
    $busqueda = "%" . $buscar . "%";

    // Por defecto solo los activos; "Inactivo" lista los dados de baja
    $estado = ($_GET["estado"] ?? "") === "Inactivo" ? "Inactivo" : "Activo";

    // Los alias fijan los nombres en minúscula para el JavaScript
    $stmt = $conexion->prepare(
        "SELECT id_proveedor,
                nombre    AS nombre,
                nit       AS nit,
                telefono  AS telefono,
                correo    AS correo,
                direccion AS direccion
         FROM proveedor
         WHERE estado = ?
           AND (nombre LIKE ? OR telefono LIKE ? OR nit LIKE ?)
         ORDER BY nombre ASC"
    );

    if (!$stmt) {

        echo json_encode([
            "success" => false,
            "mensaje" => "Error de MySQL: " . $conexion->error
        ]);

        exit;
    }

    $stmt->bind_param("ssss", $estado, $busqueda, $busqueda, $busqueda);
    $stmt->execute();

    $resultado   = $stmt->get_result();
    $proveedores = [];

    while ($fila = $resultado->fetch_assoc()) {
        $proveedores[] = $fila;
    }

    echo json_encode([
        "success" => true,
        "proveedores" => $proveedores
    ]);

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