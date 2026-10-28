<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "seguridad.php";

requerirRol(["Administrador", "Tecnico"]);

require_once "conexion.php";

// Hace que los errores de MySQL lancen excepciones (para poder deshacer)
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);


function responder($datos) {

    echo json_encode($datos);

    exit;
}


$metodo = $_SERVER["REQUEST_METHOD"];
$accion = $_GET["accion"] ?? "";


// ==========================================
// REGISTRAR COMPRA (POST con JSON)
// ==========================================

if ($metodo === "POST") {

    $datos = json_decode(file_get_contents("php://input"), true);

    if (!is_array($datos)) {

        responder([
            "success" => false,
            "mensaje" => "Los datos enviados no son válidos."
        ]);
    }

    $idProveedor = filter_var(
        $datos["id_proveedor"] ?? null,
        FILTER_VALIDATE_INT
    );

    $items = $datos["items"] ?? null;

    if (!$idProveedor || $idProveedor < 1) {

        responder([
            "success" => false,
            "mensaje" => "Selecciona un proveedor."
        ]);
    }

    if (!is_array($items) || count($items) === 0) {

        responder([
            "success" => false,
            "mensaje" => "Agrega al menos un producto a la compra."
        ]);
    }

    if (count($items) > 100) {

        responder([
            "success" => false,
            "mensaje" => "Una compra no puede tener más de 100 productos."
        ]);
    }


    // ------------------------------------------
    // Validar cada renglón y calcular los subtotales
    // (el servidor calcula, nunca confía en la pantalla)
    // ------------------------------------------

    $limite = 99999999.99;
    $lineas = [];
    $total  = 0.0;

    foreach ($items as $item) {

        $idProducto = filter_var(
            $item["id_producto"] ?? null,
            FILTER_VALIDATE_INT
        );

        $cantidad = filter_var(
            $item["cantidad"] ?? null,
            FILTER_VALIDATE_INT
        );

        $precio = $item["precio"] ?? null;

        if (!$idProducto || $idProducto < 1) {

            responder([
                "success" => false,
                "mensaje" => "Hay un producto no válido en la compra."
            ]);
        }

        if (!$cantidad || $cantidad < 1 || $cantidad > 1000000) {

            responder([
                "success" => false,
                "mensaje" => "Las cantidades deben ser números enteros mayores que cero."
            ]);
        }

        if (!is_numeric($precio) || (float)$precio <= 0 || (float)$precio > $limite) {

            responder([
                "success" => false,
                "mensaje" => "Los precios deben ser mayores que cero."
            ]);
        }

        $subtotal = round($cantidad * (float)$precio, 2);

        if ($subtotal > $limite) {

            responder([
                "success" => false,
                "mensaje" => "Uno de los subtotales es demasiado grande."
            ]);
        }

        $total += $subtotal;

        $lineas[] = [
            "id_producto" => $idProducto,
            "cantidad"    => $cantidad,
            "subtotal"    => $subtotal
        ];
    }

    $total = round($total, 2);

    if ($total > $limite) {

        responder([
            "success" => false,
            "mensaje" => "El total de la compra es demasiado grande."
        ]);
    }


    // ------------------------------------------
    // Guardar todo en una sola transacción
    // ------------------------------------------

    try {

        // El proveedor debe existir y estar activo
        $stmt = $conexion->prepare(
            "SELECT id_proveedor
             FROM proveedor
             WHERE id_proveedor = ? AND estado = 'Activo'
             LIMIT 1"
        );

        $stmt->bind_param("i", $idProveedor);
        $stmt->execute();

        if ($stmt->get_result()->num_rows === 0) {

            responder([
                "success" => false,
                "mensaje" => "El proveedor seleccionado no existe o está inactivo."
            ]);
        }

        $stmt->close();


        $conexion->begin_transaction();

        // Encabezado de la compra
        $idUsuario = (int)$_SESSION["id_usuario"];

        $stmtCompra = $conexion->prepare(
            "INSERT INTO compra (fecha, id_proveedor, id_usuario, total)
             VALUES (NOW(), ?, ?, ?)"
        );

        $stmtCompra->bind_param("iid", $idProveedor, $idUsuario, $total);
        $stmtCompra->execute();

        $idCompra = $conexion->insert_id;

        $stmtCompra->close();


        // Renglones y suma al stock
        $stmtDetalle = $conexion->prepare(
            "INSERT INTO detalle_compra
             (id_compra, id_producto, cantidad, subtotal)
             VALUES (?, ?, ?, ?)"
        );

        $stmtStock = $conexion->prepare(
            "UPDATE producto
             SET stock = stock + ?
             WHERE id_producto = ? AND estado = 'Activo'"
        );

        foreach ($lineas as $linea) {

            $cantidadDecimal = (float)$linea["cantidad"];

            $stmtDetalle->bind_param(
                "iidd",
                $idCompra,
                $linea["id_producto"],
                $cantidadDecimal,
                $linea["subtotal"]
            );

            $stmtDetalle->execute();

            $stmtStock->bind_param(
                "ii",
                $linea["cantidad"],
                $linea["id_producto"]
            );

            $stmtStock->execute();

            // Si el producto no existe o está inactivo, se cancela todo
            if ($stmtStock->affected_rows === 0) {

                $conexion->rollback();

                responder([
                    "success" => false,
                    "mensaje" => "El producto con id " . $linea["id_producto"] .
                        " no existe o está inactivo. La compra no se guardó."
                ]);
            }
        }

        $stmtDetalle->close();
        $stmtStock->close();

        $conexion->commit();

        responder([
            "success"   => true,
            "mensaje"   => "Compra registrada correctamente.",
            "id_compra" => $idCompra,
            "total"     => $total
        ]);

    } catch (mysqli_sql_exception $e) {

        // Deshacer lo que se haya alcanzado a guardar
        try {
            $conexion->rollback();
        } catch (mysqli_sql_exception $ignorar) {
        }

        responder([
            "success" => false,
            "mensaje" => "No se pudo registrar la compra.",
            "detalle" => $e->getMessage()
        ]);
    }
}


// ==========================================
// DETALLE DE UNA COMPRA (GET)
// ==========================================

if ($metodo === "GET" && $accion === "detalle") {

    $idCompra = filter_var(
        $_GET["id_compra"] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$idCompra || $idCompra < 1) {

        responder([
            "success" => false,
            "mensaje" => "La compra seleccionada no es válida."
        ]);
    }

    try {

        $stmt = $conexion->prepare(
            "SELECT p.codigo AS codigo,
                    p.nombre AS producto,
                    d.cantidad AS cantidad,
                    d.subtotal AS subtotal
             FROM detalle_compra d
             INNER JOIN producto p ON p.id_producto = d.id_producto
             WHERE d.id_compra = ?
             ORDER BY d.id_detalle ASC"
        );

        $stmt->bind_param("i", $idCompra);
        $stmt->execute();

        $resultado = $stmt->get_result();
        $detalle   = [];

        while ($fila = $resultado->fetch_assoc()) {

            $cantidad = (float)$fila["cantidad"];
            $subtotal = (float)$fila["subtotal"];

            $detalle[] = [
                "codigo"          => $fila["codigo"],
                "producto"        => $fila["producto"],
                "cantidad"        => (int)$cantidad,
                "precio_unitario" => $cantidad > 0
                    ? round($subtotal / $cantidad, 2)
                    : 0,
                "subtotal"        => $subtotal
            ];
        }

        responder([
            "success" => true,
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
// CONSULTAR COMPRAS (GET)
// ==========================================

if ($metodo === "GET" && $accion === "consultar") {

    $buscar   = trim($_GET["buscar"] ?? "");
    $busqueda = "%" . $buscar . "%";

    try {

        $stmt = $conexion->prepare(
            "SELECT c.id_compra AS id_compra,
                    c.fecha AS fecha,
                    pr.nombre AS proveedor,
                    u.nombre AS usuario,
                    c.total AS total
             FROM compra c
             INNER JOIN proveedor pr ON pr.id_proveedor = c.id_proveedor
             INNER JOIN usuarios u ON u.id_usuario = c.id_usuario
             WHERE pr.nombre LIKE ?
             ORDER BY c.fecha DESC, c.id_compra DESC
             LIMIT 200"
        );

        $stmt->bind_param("s", $busqueda);
        $stmt->execute();

        $resultado = $stmt->get_result();
        $compras   = [];

        while ($fila = $resultado->fetch_assoc()) {
            $compras[] = $fila;
        }

        responder([
            "success" => true,
            "compras" => $compras
        ]);

    } catch (mysqli_sql_exception $e) {

        responder([
            "success" => false,
            "mensaje" => "No se pudieron consultar las compras.",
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