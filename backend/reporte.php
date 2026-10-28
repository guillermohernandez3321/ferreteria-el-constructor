<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "seguridad.php";

requerirRol(["Administrador", "Tecnico"]);

require_once "conexion.php";

// Hace que los errores de MySQL lancen excepciones
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);


function responder($datos) {

    echo json_encode($datos);

    exit;
}


// Valida una fecha con formato AAAA-MM-DD
function fechaValida($texto) {

    if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $texto, $partes)) {
        return false;
    }

    return checkdate((int)$partes[2], (int)$partes[3], (int)$partes[1]);
}


$accion = $_GET["accion"] ?? "";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {

    http_response_code(405);

    responder([
        "success" => false,
        "mensaje" => "Método no permitido."
    ]);
}


// Fechas del período (vacías = sin límite)
$desde = trim($_GET["desde"] ?? "");
$hasta = trim($_GET["hasta"] ?? "");

if ($desde !== "" && !fechaValida($desde)) {

    responder([
        "success" => false,
        "mensaje" => "La fecha inicial no es válida."
    ]);
}

if ($hasta !== "" && !fechaValida($hasta)) {

    responder([
        "success" => false,
        "mensaje" => "La fecha final no es válida."
    ]);
}

if ($desde !== "" && $hasta !== "" && $desde > $hasta) {

    responder([
        "success" => false,
        "mensaje" => "La fecha inicial no puede ser mayor que la final."
    ]);
}

$desdeConsulta = $desde !== "" ? $desde : "1900-01-01";
$hastaConsulta = $hasta !== "" ? $hasta : "2999-12-31";


try {

    // ======================================
    // REPORTE DE VENTAS
    // ======================================

    if ($accion === "ventas") {

        $stmt = $conexion->prepare(
            "SELECT v.id_venta AS id_venta,
                    v.fecha AS fecha,
                    c.nombre AS cliente,
                    u.nombre AS vendedor,
                    v.estado AS estado,
                    v.total AS total
             FROM venta v
             INNER JOIN cliente c ON c.id_cliente = v.id_cliente
             INNER JOIN usuarios u ON u.id_usuario = v.usuario
             WHERE DATE(v.fecha) BETWEEN ? AND ?
             ORDER BY v.fecha ASC, v.id_venta ASC
             LIMIT 5000"
        );

        $stmt->bind_param("ss", $desdeConsulta, $hastaConsulta);
        $stmt->execute();

        $resultado = $stmt->get_result();
        $filas     = [];

        while ($fila = $resultado->fetch_assoc()) {
            $filas[] = $fila;
        }

        responder([
            "success" => true,
            "ventas"  => $filas
        ]);
    }


    // ======================================
    // REPORTE DE COMPRAS
    // ======================================

    if ($accion === "compras") {

        $stmt = $conexion->prepare(
            "SELECT c.id_compra AS id_compra,
                    c.fecha AS fecha,
                    pr.nombre AS proveedor,
                    u.nombre AS usuario,
                    c.total AS total
             FROM compra c
             INNER JOIN proveedor pr ON pr.id_proveedor = c.id_proveedor
             INNER JOIN usuarios u ON u.id_usuario = c.id_usuario
             WHERE DATE(c.fecha) BETWEEN ? AND ?
             ORDER BY c.fecha ASC, c.id_compra ASC
             LIMIT 5000"
        );

        $stmt->bind_param("ss", $desdeConsulta, $hastaConsulta);
        $stmt->execute();

        $resultado = $stmt->get_result();
        $filas     = [];

        while ($fila = $resultado->fetch_assoc()) {
            $filas[] = $fila;
        }

        responder([
            "success" => true,
            "compras" => $filas
        ]);
    }


    // ======================================
    // REPORTE DE INVENTARIO
    // ======================================

    if ($accion === "inventario") {

        $resultado = $conexion->query(
            "SELECT codigo, nombre, stock, stock_minimo,
                    precio_compra, precio_venta
             FROM producto
             WHERE estado = 'Activo'
             ORDER BY nombre ASC"
        );

        $filas = [];

        while ($fila = $resultado->fetch_assoc()) {
            $filas[] = $fila;
        }

        responder([
            "success"    => true,
            "inventario" => $filas
        ]);
    }

} catch (mysqli_sql_exception $e) {

    responder([
        "success" => false,
        "mensaje" => "No se pudo generar el reporte.",
        "detalle" => $e->getMessage()
    ]);
}


http_response_code(400);

responder([
    "success" => false,
    "mensaje" => "Reporte no válido."
]);

?>