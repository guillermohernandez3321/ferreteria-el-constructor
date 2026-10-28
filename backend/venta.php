<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "seguridad.php";

requerirRol(["Administrador", "Tecnico", "Operativo"]);

require_once "conexion.php";

// Hace que los errores de MySQL lancen excepciones (para poder deshacer)
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);


function responder($datos) {

    echo json_encode($datos);

    exit;
}


$metodo = $_SERVER["REQUEST_METHOD"];
$limite = 99999999.99;


// ==========================================
// REGISTRAR O ANULAR UNA VENTA (POST con JSON)
// ==========================================

if ($metodo === "POST") {

    $datos = json_decode(file_get_contents("php://input"), true);

    if (!is_array($datos)) {

        responder([
            "success" => false,
            "mensaje" => "Los datos enviados no son válidos."
        ]);
    }

    $accion = $datos["accion"] ?? "";


    // ======================================
    // GUARDAR VENTA
    // ======================================

    if ($accion === "guardar") {

        $idCliente = filter_var(
            $datos["id_cliente"] ?? null,
            FILTER_VALIDATE_INT
        );

        $items = $datos["items"] ?? null;

        if (!$idCliente || $idCliente < 1) {

            responder([
                "success" => false,
                "mensaje" => "Selecciona un cliente."
            ]);
        }

        if (!is_array($items) || count($items) === 0) {

            responder([
                "success" => false,
                "mensaje" => "Agrega al menos un producto a la venta."
            ]);
        }

        if (count($items) > 100) {

            responder([
                "success" => false,
                "mensaje" => "Una venta no puede tener más de 100 productos."
            ]);
        }


        // Validar lo que pide la pantalla
        // (el precio NO se recibe: lo toma el servidor del producto)
        $pedidas = [];
        $vistos  = [];

        foreach ($items as $item) {

            $idProducto = filter_var(
                $item["id_producto"] ?? null,
                FILTER_VALIDATE_INT
            );

            $cantidad = filter_var(
                $item["cantidad"] ?? null,
                FILTER_VALIDATE_INT
            );

            if (!$idProducto || $idProducto < 1) {

                responder([
                    "success" => false,
                    "mensaje" => "Hay un producto no válido en la venta."
                ]);
            }

            if (!$cantidad || $cantidad < 1 || $cantidad > 1000000) {

                responder([
                    "success" => false,
                    "mensaje" => "Las cantidades deben ser números enteros mayores que cero."
                ]);
            }

            if (isset($vistos[$idProducto])) {

                responder([
                    "success" => false,
                    "mensaje" => "Hay productos repetidos en la venta."
                ]);
            }

            $vistos[$idProducto] = true;

            $pedidas[] = [
                "id_producto" => $idProducto,
                "cantidad"    => $cantidad
            ];
        }


        try {

            // El cliente debe existir
            $stmt = $conexion->prepare(
                "SELECT id_cliente
                 FROM cliente
                 WHERE id_cliente = ?
                 LIMIT 1"
            );

            $stmt->bind_param("i", $idCliente);
            $stmt->execute();

            if ($stmt->get_result()->num_rows === 0) {

                responder([
                    "success" => false,
                    "mensaje" => "El cliente seleccionado no existe."
                ]);
            }

            $stmt->close();


            $conexion->begin_transaction();

            // Revisar cada producto: precio y stock salen de la base
            $stmtProducto = $conexion->prepare(
                "SELECT nombre, precio_venta, stock
                 FROM producto
                 WHERE id_producto = ? AND estado = 'Activo'
                 FOR UPDATE"
            );

            $lineas = [];
            $total  = 0.0;

            foreach ($pedidas as $pedida) {

                $stmtProducto->bind_param("i", $pedida["id_producto"]);
                $stmtProducto->execute();

                $fila = $stmtProducto->get_result()->fetch_assoc();

                if (!$fila) {

                    $conexion->rollback();

                    responder([
                        "success" => false,
                        "mensaje" => "El producto con id " .
                            $pedida["id_producto"] .
                            " no existe o está inactivo. La venta no se guardó."
                    ]);
                }

                if ((int)$fila["stock"] < $pedida["cantidad"]) {

                    $conexion->rollback();

                    responder([
                        "success" => false,
                        "mensaje" => "Stock insuficiente para " .
                            $fila["nombre"] . ". Disponible: " .
                            (int)$fila["stock"] . ". La venta no se guardó."
                    ]);
                }

                $precio   = (float)$fila["precio_venta"];
                $subtotal = round($pedida["cantidad"] * $precio, 2);

                $total += $subtotal;

                $lineas[] = [
                    "id_producto" => $pedida["id_producto"],
                    "cantidad"    => $pedida["cantidad"],
                    "precio"      => $precio,
                    "subtotal"    => $subtotal
                ];
            }

            $stmtProducto->close();

            $total = round($total, 2);

            if ($total > $limite) {

                $conexion->rollback();

                responder([
                    "success" => false,
                    "mensaje" => "El total de la venta es demasiado grande."
                ]);
            }


            // Encabezado de la venta
            $idUsuario = (int)$_SESSION["id_usuario"];

            $stmtVenta = $conexion->prepare(
                "INSERT INTO venta (fecha, id_cliente, usuario, total)
                 VALUES (NOW(), ?, ?, ?)"
            );

            $stmtVenta->bind_param("iid", $idCliente, $idUsuario, $total);
            $stmtVenta->execute();

            $idVenta = $conexion->insert_id;

            $stmtVenta->close();


            // Renglones, baja de stock y movimiento de inventario
            $stmtDetalle = $conexion->prepare(
                "INSERT INTO detalle_venta
                 (id_venta, id_producto, cantidad, precio_unitario, sutotal)
                 VALUES (?, ?, ?, ?, ?)"
            );

            $stmtStock = $conexion->prepare(
                "UPDATE producto
                 SET stock = stock - ?
                 WHERE id_producto = ? AND stock >= ?"
            );

            $stmtMovimiento = $conexion->prepare(
                "INSERT INTO movimientos_invetario
                 (id_producto, tipo_movimiento, cantidad, fecha, descripcion)
                 VALUES (?, 'Salida', ?, NOW(), ?)"
            );

            $descripcion = "Venta N° " . $idVenta;

            foreach ($lineas as $linea) {

                $stmtDetalle->bind_param(
                    "iiidd",
                    $idVenta,
                    $linea["id_producto"],
                    $linea["cantidad"],
                    $linea["precio"],
                    $linea["subtotal"]
                );

                $stmtDetalle->execute();

                $stmtStock->bind_param(
                    "iii",
                    $linea["cantidad"],
                    $linea["id_producto"],
                    $linea["cantidad"]
                );

                $stmtStock->execute();

                // Si el stock ya no alcanzaba, se cancela todo
                if ($stmtStock->affected_rows === 0) {

                    $conexion->rollback();

                    responder([
                        "success" => false,
                        "mensaje" => "El stock cambió mientras se guardaba la venta. Inténtalo de nuevo."
                    ]);
                }

                $stmtMovimiento->bind_param(
                    "iis",
                    $linea["id_producto"],
                    $linea["cantidad"],
                    $descripcion
                );

                $stmtMovimiento->execute();
            }

            $stmtDetalle->close();
            $stmtStock->close();
            $stmtMovimiento->close();

            $conexion->commit();

            responder([
                "success"  => true,
                "mensaje"  => "Venta registrada correctamente.",
                "id_venta" => $idVenta,
                "total"    => $total
            ]);

        } catch (mysqli_sql_exception $e) {

            try {
                $conexion->rollback();
            } catch (mysqli_sql_exception $ignorar) {
            }

            responder([
                "success" => false,
                "mensaje" => "No se pudo registrar la venta.",
                "detalle" => $e->getMessage()
            ]);
        }
    }


    // ======================================
    // ANULAR VENTA (devuelve el stock)
    // ======================================

    if ($accion === "anular") {

        // Solo Administrador y Técnico pueden anular
        requerirRol(["Administrador", "Tecnico"]);

        $idVenta = filter_var(
            $datos["id_venta"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$idVenta || $idVenta < 1) {

            responder([
                "success" => false,
                "mensaje" => "La venta seleccionada no es válida."
            ]);
        }

        try {

            $conexion->begin_transaction();

            $stmt = $conexion->prepare(
                "SELECT estado
                 FROM venta
                 WHERE id_venta = ?
                 FOR UPDATE"
            );

            $stmt->bind_param("i", $idVenta);
            $stmt->execute();

            $venta = $stmt->get_result()->fetch_assoc();

            $stmt->close();

            if (!$venta) {

                $conexion->rollback();

                responder([
                    "success" => false,
                    "mensaje" => "La venta no existe."
                ]);
            }

            if ($venta["estado"] === "Anulada") {

                $conexion->rollback();

                responder([
                    "success" => false,
                    "mensaje" => "La venta ya está anulada."
                ]);
            }

            // Leer los renglones de la venta
            $stmt = $conexion->prepare(
                "SELECT id_producto, cantidad
                 FROM detalle_venta
                 WHERE id_venta = ?"
            );

            $stmt->bind_param("i", $idVenta);
            $stmt->execute();

            $resultado = $stmt->get_result();
            $renglones = [];

            while ($fila = $resultado->fetch_assoc()) {
                $renglones[] = $fila;
            }

            $stmt->close();

            // Devolver el stock y registrar la entrada
            $stmtStock = $conexion->prepare(
                "UPDATE producto
                 SET stock = stock + ?
                 WHERE id_producto = ?"
            );

            $stmtMovimiento = $conexion->prepare(
                "INSERT INTO movimientos_invetario
                 (id_producto, tipo_movimiento, cantidad, fecha, descripcion)
                 VALUES (?, 'Entrada', ?, NOW(), ?)"
            );

            $descripcion = "Anulación de la venta N° " . $idVenta;

            foreach ($renglones as $renglon) {

                $idProducto = (int)$renglon["id_producto"];
                $cantidad   = (int)$renglon["cantidad"];

                $stmtStock->bind_param("ii", $cantidad, $idProducto);
                $stmtStock->execute();

                $stmtMovimiento->bind_param(
                    "iis",
                    $idProducto,
                    $cantidad,
                    $descripcion
                );

                $stmtMovimiento->execute();
            }

            $stmtStock->close();
            $stmtMovimiento->close();

            // Marcar la venta como anulada
            $stmt = $conexion->prepare(
                "UPDATE venta
                 SET estado = 'Anulada'
                 WHERE id_venta = ?"
            );

            $stmt->bind_param("i", $idVenta);
            $stmt->execute();

            $stmt->close();

            $conexion->commit();

            responder([
                "success" => true,
                "mensaje" => "Venta anulada. El stock fue devuelto."
            ]);

        } catch (mysqli_sql_exception $e) {

            try {
                $conexion->rollback();
            } catch (mysqli_sql_exception $ignorar) {
            }

            responder([
                "success" => false,
                "mensaje" => "No se pudo anular la venta.",
                "detalle" => $e->getMessage()
            ]);
        }
    }


    responder([
        "success" => false,
        "mensaje" => "Acción no válida."
    ]);
}


// ==========================================
// CONSULTAS (GET)
// ==========================================

$accion = $_GET["accion"] ?? "";


// Lista de clientes para el desplegable de la venta
if ($metodo === "GET" && $accion === "clientes") {

    try {

        $resultado = $conexion->query(
            "SELECT id_cliente, nombre, nit
             FROM cliente
             ORDER BY nombre ASC"
        );

        $clientes = [];

        while ($fila = $resultado->fetch_assoc()) {
            $clientes[] = $fila;
        }

        responder([
            "success"  => true,
            "clientes" => $clientes
        ]);

    } catch (mysqli_sql_exception $e) {

        responder([
            "success" => false,
            "mensaje" => "No se pudieron consultar los clientes.",
            "detalle" => $e->getMessage()
        ]);
    }
}


// Lista de ventas
if ($metodo === "GET" && $accion === "consultar") {

    $buscar   = trim($_GET["buscar"] ?? "");
    $busqueda = "%" . $buscar . "%";

    try {

        $stmt = $conexion->prepare(
            "SELECT v.id_venta AS id_venta,
                    v.fecha AS fecha,
                    c.nombre AS cliente,
                    u.nombre AS vendedor,
                    v.total AS total,
                    v.estado AS estado
             FROM venta v
             INNER JOIN cliente c ON c.id_cliente = v.id_cliente
             INNER JOIN usuarios u ON u.id_usuario = v.usuario
             WHERE c.nombre LIKE ?
             ORDER BY v.fecha DESC, v.id_venta DESC
             LIMIT 200"
        );

        $stmt->bind_param("s", $busqueda);
        $stmt->execute();

        $resultado = $stmt->get_result();
        $ventas    = [];

        while ($fila = $resultado->fetch_assoc()) {
            $ventas[] = $fila;
        }

        responder([
            "success" => true,
            "ventas"  => $ventas
        ]);

    } catch (mysqli_sql_exception $e) {

        responder([
            "success" => false,
            "mensaje" => "No se pudieron consultar las ventas.",
            "detalle" => $e->getMessage()
        ]);
    }
}


// Detalle de una venta (sirve también para el comprobante)
if ($metodo === "GET" && $accion === "detalle") {

    $idVenta = filter_var(
        $_GET["id_venta"] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$idVenta || $idVenta < 1) {

        responder([
            "success" => false,
            "mensaje" => "La venta seleccionada no es válida."
        ]);
    }

    try {

        $stmt = $conexion->prepare(
            "SELECT v.id_venta AS id_venta,
                    v.fecha AS fecha,
                    v.total AS total,
                    v.estado AS estado,
                    c.nombre AS cliente,
                    c.nit AS nit,
                    u.nombre AS vendedor
             FROM venta v
             INNER JOIN cliente c ON c.id_cliente = v.id_cliente
             INNER JOIN usuarios u ON u.id_usuario = v.usuario
             WHERE v.id_venta = ?
             LIMIT 1"
        );

        $stmt->bind_param("i", $idVenta);
        $stmt->execute();

        $venta = $stmt->get_result()->fetch_assoc();

        $stmt->close();

        if (!$venta) {

            responder([
                "success" => false,
                "mensaje" => "La venta no existe."
            ]);
        }

        $stmt = $conexion->prepare(
            "SELECT p.codigo AS codigo,
                    p.nombre AS producto,
                    d.cantidad AS cantidad,
                    d.precio_unitario AS precio_unitario,
                    d.sutotal AS subtotal
             FROM detalle_venta d
             INNER JOIN producto p ON p.id_producto = d.id_producto
             WHERE d.id_venta = ?
             ORDER BY d.id_detalle ASC"
        );

        $stmt->bind_param("i", $idVenta);
        $stmt->execute();

        $resultado = $stmt->get_result();
        $detalle   = [];

        while ($fila = $resultado->fetch_assoc()) {
            $detalle[] = $fila;
        }

        responder([
            "success" => true,
            "venta"   => $venta,
            "detalle" => $detalle
        ]);

    } catch (mysqli_sql_exception $e) {

        responder([
            "success" => false,
            "mensaje" => "No se pudo consultar el detalle.",
            "detalle" => $e->getMessage()
        ]);
    }
}


// ==========================================
// ACCIÓN NO VÁLIDA
// ==========================================

http_response_code(400);

responder([
    "success" => false,
    "mensaje" => "Acción no válida."
]);

?>