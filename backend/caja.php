<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "seguridad.php";

requerirRol(["Administrador", "Tecnico", "Operativo"]);

require_once "conexion.php";

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);


function responder($datos) {

    echo json_encode($datos);

    exit;
}


$accion = $_GET["accion"] ?? "";

// El Operativo solo ve sus propias ventas; los demás ven todas
$soloMias = ($_SESSION["rol"] ?? "") === "Operativo";
$idUsuario = (int)($_SESSION["id_usuario"] ?? 0);

try {

    // ======================================
    // RESUMEN DE UN DÍA
    // ======================================

    if ($accion === "resumen") {

        $fecha = $_GET["fecha"] ?? date("Y-m-d");

        $d = DateTime::createFromFormat("Y-m-d", $fecha);

        if (!$d || $d->format("Y-m-d") !== $fecha) {

            responder([
                "success" => false,
                "mensaje" => "La fecha no es válida."
            ]);
        }

        $filtroUsuario = $soloMias ? " AND v.usuario = ? " : "";

        // Totales del día
        $sql =
            "SELECT
                COALESCE(SUM(CASE WHEN v.estado = 'Anulada' THEN 0 ELSE 1 END), 0) AS cantidad,
                COALESCE(SUM(CASE WHEN v.estado = 'Anulada' THEN 0 ELSE v.total END), 0) AS total,
                COALESCE(SUM(CASE WHEN v.estado = 'Anulada' THEN 1 ELSE 0 END), 0) AS anuladas,
                COALESCE(SUM(CASE WHEN v.estado = 'Anulada' THEN v.total ELSE 0 END), 0) AS total_anulado
             FROM venta v
             WHERE DATE(v.fecha) = ? " . $filtroUsuario;

        $stmt = $conexion->prepare($sql);

        if ($soloMias) {
            $stmt->bind_param("si", $fecha, $idUsuario);
        } else {
            $stmt->bind_param("s", $fecha);
        }

        $stmt->execute();
        $totales = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        // Ventas por vendedor
        $sql =
            "SELECT u.nombre AS vendedor,
                    COUNT(*) AS cantidad,
                    COALESCE(SUM(v.total), 0) AS total
             FROM venta v
             INNER JOIN usuarios u ON u.id_usuario = v.usuario
             WHERE DATE(v.fecha) = ?
               AND v.estado <> 'Anulada' " . $filtroUsuario . "
             GROUP BY u.id_usuario, u.nombre
             ORDER BY total DESC";

        $stmt = $conexion->prepare($sql);

        if ($soloMias) {
            $stmt->bind_param("si", $fecha, $idUsuario);
        } else {
            $stmt->bind_param("s", $fecha);
        }

        $stmt->execute();

        $vendedores = [];
        $resultado = $stmt->get_result();

        while ($fila = $resultado->fetch_assoc()) {
            $vendedores[] = $fila;
        }

        $stmt->close();

        responder([
            "success"    => true,
            "fecha"      => $fecha,
            "totales"    => $totales,
            "vendedores" => $vendedores
        ]);
    }

    // ======================================
    // RESUMEN POR DÍA (últimos 30 días)
    // ======================================

    if ($accion === "historial") {

        $filtroUsuario = $soloMias ? " AND v.usuario = ? " : "";

        $sql =
            "SELECT DATE(v.fecha) AS dia,
                    SUM(CASE WHEN v.estado = 'Anulada' THEN 0 ELSE 1 END) AS cantidad,
                    SUM(CASE WHEN v.estado = 'Anulada' THEN 0 ELSE v.total END) AS total,
                    SUM(CASE WHEN v.estado = 'Anulada' THEN 1 ELSE 0 END) AS anuladas
             FROM venta v
             WHERE v.fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) " . $filtroUsuario . "
             GROUP BY DATE(v.fecha)
             ORDER BY dia DESC";

        $stmt = $conexion->prepare($sql);

        if ($soloMias) {
            $stmt->bind_param("i", $idUsuario);
        }

        $stmt->execute();

        $dias = [];
        $resultado = $stmt->get_result();

        while ($fila = $resultado->fetch_assoc()) {
            $dias[] = $fila;
        }

        $stmt->close();

        responder([
            "success" => true,
            "dias"    => $dias
        ]);
    }

    responder([
        "success" => false,
        "mensaje" => "Acción no válida."
    ]);

} catch (mysqli_sql_exception $e) {

    responder([
        "success" => false,
        "mensaje" => "No se pudo consultar la caja.",
        "detalle" => $e->getMessage()
    ]);
}