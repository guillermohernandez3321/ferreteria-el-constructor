<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "seguridad.php";

requerirRol(["Administrador", "Operativo"]);

require_once "conexion.php";

// Hace que los errores de MySQL lancen excepciones
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);


function responder($datos) {

    echo json_encode($datos);

    exit;
}


// Lee y valida los datos del formulario de cliente
function leerDatosCliente() {

    $nombre    = trim($_POST["nombre"] ?? "");
    $nit       = trim($_POST["nit"] ?? "");
    $telefono  = trim($_POST["telefono"] ?? "");
    $correo    = trim($_POST["correo"] ?? "");
    $direccion = trim($_POST["direccion"] ?? "");

    if ($nombre === "") {

        responder([
            "success" => false,
            "mensaje" => "El nombre del cliente es obligatorio."
        ]);
    }

    // Longitudes máximas según la tabla cliente
    if (
        mb_strlen($nombre) > 100 ||
        mb_strlen($nit) > 45 ||
        mb_strlen($telefono) > 45 ||
        mb_strlen($correo) > 45 ||
        mb_strlen($direccion) > 45
    ) {

        responder([
            "success" => false,
            "mensaje" => "Alguno de los datos es demasiado largo."
        ]);
    }

    if ($correo !== "" && !filter_var($correo, FILTER_VALIDATE_EMAIL)) {

        responder([
            "success" => false,
            "mensaje" => "El correo electrónico no es válido."
        ]);
    }

    if (mb_strtolower($nombre) === "consumidor final") {

        responder([
            "success" => false,
            "mensaje" => "Ese nombre está reservado para las ventas sin cliente."
        ]);
    }

    // Los datos opcionales vacíos se guardan como NULL
    return [
        $nombre,
        $nit === "" ? null : $nit,
        $telefono === "" ? null : $telefono,
        $correo === "" ? null : $correo,
        $direccion === "" ? null : $direccion
    ];
}


// ¿Otro cliente ya usa ese NIT? ("CF" se puede repetir)
function nitRepetido($conexion, $nit, $excluirId) {

    if ($nit === null || strtoupper($nit) === "CF") {
        return false;
    }

    $stmt = $conexion->prepare(
        "SELECT id_cliente
         FROM cliente
         WHERE nit = ? AND id_cliente <> ?
         LIMIT 1"
    );

    $stmt->bind_param("si", $nit, $excluirId);
    $stmt->execute();

    $repetido = $stmt->get_result()->num_rows > 0;

    $stmt->close();

    return $repetido;
}


$accion = $_POST["accion"] ?? $_GET["accion"] ?? "";


try {

    // ======================================
    // REGISTRAR CLIENTE
    // ======================================

    if ($accion === "guardar") {

        [$nombre, $nit, $telefono, $correo, $direccion] = leerDatosCliente();

        if (nitRepetido($conexion, $nit, 0)) {

            responder([
                "success" => false,
                "mensaje" => "Ya existe un cliente con ese NIT."
            ]);
        }

        $stmt = $conexion->prepare(
            "INSERT INTO cliente (nombre, nit, telefono, correo, direccion)
             VALUES (?, ?, ?, ?, ?)"
        );

        $stmt->bind_param(
            "sssss",
            $nombre,
            $nit,
            $telefono,
            $correo,
            $direccion
        );

        $stmt->execute();

        responder([
            "success" => true,
            "mensaje" => "Cliente registrado correctamente."
        ]);
    }


    // ======================================
    // EDITAR CLIENTE
    // ======================================

    if ($accion === "editar") {

        $id = filter_var(
            $_POST["id_cliente"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$id || $id < 1) {

            responder([
                "success" => false,
                "mensaje" => "El cliente seleccionado no es válido."
            ]);
        }

        [$nombre, $nit, $telefono, $correo, $direccion] = leerDatosCliente();

        $stmt = $conexion->prepare(
            "SELECT nombre
             FROM cliente
             WHERE id_cliente = ?
             LIMIT 1"
        );

        $stmt->bind_param("i", $id);
        $stmt->execute();

        $actual = $stmt->get_result()->fetch_assoc();

        $stmt->close();

        if (!$actual) {

            responder([
                "success" => false,
                "mensaje" => "El cliente no existe."
            ]);
        }

        if (mb_strtolower($actual["nombre"]) === "consumidor final") {

            responder([
                "success" => false,
                "mensaje" => "El cliente Consumidor Final no se puede modificar."
            ]);
        }

        if (nitRepetido($conexion, $nit, $id)) {

            responder([
                "success" => false,
                "mensaje" => "Ya existe otro cliente con ese NIT."
            ]);
        }

        $stmt = $conexion->prepare(
            "UPDATE cliente
             SET nombre = ?, nit = ?, telefono = ?, correo = ?, direccion = ?
             WHERE id_cliente = ?"
        );

        $stmt->bind_param(
            "sssssi",
            $nombre,
            $nit,
            $telefono,
            $correo,
            $direccion,
            $id
        );

        $stmt->execute();

        responder([
            "success" => true,
            "mensaje" => $stmt->affected_rows > 0
                ? "Cliente actualizado correctamente."
                : "No se detectaron cambios."
        ]);
    }


    // ======================================
    // CONSULTAR CLIENTES
    // ======================================

    if ($accion === "consultar") {

        $buscar   = trim($_GET["buscar"] ?? "");
        $busqueda = "%" . $buscar . "%";

        // Consumidor Final es un cliente del sistema: no se administra
        $stmt = $conexion->prepare(
            "SELECT id_cliente,
                    nombre    AS nombre,
                    nit       AS nit,
                    telefono  AS telefono,
                    correo    AS correo,
                    direccion AS direccion
             FROM cliente
             WHERE LOWER(nombre) <> 'consumidor final'
               AND (nombre LIKE ? OR nit LIKE ? OR telefono LIKE ?)
             ORDER BY nombre ASC
             LIMIT 500"
        );

        $stmt->bind_param("sss", $busqueda, $busqueda, $busqueda);
        $stmt->execute();

        $resultado = $stmt->get_result();
        $clientes  = [];

        while ($fila = $resultado->fetch_assoc()) {
            $clientes[] = $fila;
        }

        responder([
            "success"  => true,
            "clientes" => $clientes
        ]);
    }

} catch (mysqli_sql_exception $e) {

    responder([
        "success" => false,
        "mensaje" => "No se pudo completar la operación con el cliente.",
        "detalle" => $e->getMessage()
    ]);
}


http_response_code(400);

responder([
    "success" => false,
    "mensaje" => "Acción no válida."
]);

?>