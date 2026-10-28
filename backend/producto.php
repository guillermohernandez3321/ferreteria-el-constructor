
<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "seguridad.php";

$metodo = $_SERVER["REQUEST_METHOD"];

if ($metodo === "POST") {
    requerirRol(["Administrador", "Tecnico"]);
} else {
    requerirRol(["Administrador", "Tecnico", "Operativo"]);
}

require_once "conexion.php";

// ==========================================
// REGISTRAR, EDITAR O DAR DE BAJA
// ==========================================

if ($metodo === "POST") {

    $datos = json_decode(file_get_contents("php://input"), true);

    if (!is_array($datos)) {
        echo json_encode([
            "success" => false,
            "mensaje" => "Los datos enviados no son válidos."
        ]);
        exit;
    }

    $accion = $datos["accion"] ?? "guardar";

    // ======================================
    // DAR DE BAJA UN PRODUCTO
    // ======================================

    if ($accion === "baja") {

        $id = filter_var(
            $datos["id_producto"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$id || $id < 1) {
            echo json_encode([
                "success" => false,
                "mensaje" => "El producto seleccionado no es válido."
            ]);
            exit;
        }

        $stmt = $conexion->prepare(
            "UPDATE producto SET estado = 'Inactivo'
             WHERE id_producto = ? AND estado = 'Activo'"
        );

        $stmt->bind_param("i", $id);
        $stmt->execute();

        if ($stmt->affected_rows > 0) {
            echo json_encode([
                "success" => true,
                "mensaje" => "Producto dado de baja correctamente."
            ]);
        } else {
            echo json_encode([
                "success" => false,
                "mensaje" => "El producto no existe o ya está inactivo."
            ]);
        }

        $stmt->close();
        $conexion->close();
        exit;
    }

    // ======================================
    // ACTIVAR UN PRODUCTO DADO DE BAJA
    // ======================================

    if ($accion === "activar") {

        $id = filter_var(
            $datos["id_producto"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$id || $id < 1) {
            echo json_encode([
                "success" => false,
                "mensaje" => "El producto seleccionado no es válido."
            ]);
            exit;
        }

        $stmt = $conexion->prepare(
            "UPDATE producto
             SET estado = 'Activo'
             WHERE id_producto = ?
             AND estado = 'Inactivo'"
        );

        if (!$stmt) {
            echo json_encode([
                "success" => false,
                "mensaje" => "No se pudo preparar la activación."
            ]);
            exit;
        }

        $stmt->bind_param("i", $id);
        $stmt->execute();

        if ($stmt->affected_rows > 0) {
            echo json_encode([
                "success" => true,
                "mensaje" => "Producto activado correctamente."
            ]);
        } else {
            echo json_encode([
                "success" => false,
                "mensaje" => "El producto no existe o ya está activo."
            ]);
        }

        $stmt->close();
        $conexion->close();
        exit;
    }



    // ======================================
    // VALIDAR DATOS DEL PRODUCTO
    // ======================================

    $codigo = trim($datos["codigo"] ?? "");
    $nombre = trim($datos["nombre"] ?? "");
    $descripcion = trim($datos["descripcion"] ?? "");
    $precioCompra = $datos["precio_compra"] ?? "";
    $precioVenta = $datos["precio_venta"] ?? "";
    $stock = $datos["stock"] ?? "";
    $stockMinimo = $datos["stock_minimo"] ?? "";

if (
    $codigo === "" ||
    $nombre === "" ||
    $precioCompra === "" ||
    $precioVenta === "" ||
    $stock === "" ||
    $stockMinimo === ""
) {
    echo json_encode([
        "success" => false,
        "mensaje" => "Completa todos los campos obligatorios."
    ]);
    exit;
}

    if (
        !is_numeric($precioCompra) ||
        !is_numeric($precioVenta) ||
        !is_numeric($stock) ||
        (float)$precioCompra < 0 ||
        (float)$precioVenta < 0 ||
        (float)$stock < 0 ||
        (float)$stock != (int)$stock
    ) {
        echo json_encode([
            "success" => false,
            "mensaje" => "Verifica los precios y el stock."
        ]);
        exit;
    }

    $precioCompra = (float)$precioCompra;
    $precioVenta = (float)$precioVenta;
    $stock = (int)$stock;
    $stockMinimo = (int)$stockMinimo;

    // ======================================
    // EDITAR PRODUCTO EXISTENTE
    // ======================================

    if ($accion === "editar") {

        $id = filter_var(
            $datos["id_producto"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$id || $id < 1) {
            echo json_encode([
                "success" => false,
                "mensaje" => "El producto seleccionado no es válido."
            ]);
            exit;
        }

        $sql = "UPDATE producto
                SET codigo = ?,
                    nombre = ?,
                    descripcion = ?,
                    precio_compra = ?,
                    precio_venta = ?,
                    stock = ?,
                    stock_minimo = ?
                WHERE id_producto = ?
                AND estado = 'Activo'";

        $stmt = $conexion->prepare($sql);

        $stmt->bind_param(
            "sssddiii",
            $codigo,
            $nombre,
            $descripcion,
            $precioCompra,
            $precioVenta,
            $stock,
            $stockMinimo,
            $id
        );

    } elseif ($accion === "guardar") {

        // ==================================
        // REGISTRAR PRODUCTO NUEVO
        // ==================================

        $sql = "INSERT INTO producto
                (codigo, nombre, descripcion,
                precio_compra, precio_venta, stock, stock_minimo)
                VALUES (?, ?, ?, ?, ?, ?, ?)";

        $stmt = $conexion->prepare($sql);

        $stmt->bind_param(
            "sssddii",
            $codigo,
            $nombre,
            $descripcion,
            $precioCompra,
            $precioVenta,
            $stock,
            $stockMinimo
        );

    } else {
        echo json_encode([
            "success" => false,
            "mensaje" => "La acción solicitada no es válida."
        ]);
        exit;
    }

    if (!$stmt) {
        echo json_encode([
            "success" => false,
            "mensaje" => "No se pudo preparar la operación."
        ]);
        exit;
    }

    if ($stmt->execute()) {

        if ($accion === "editar" && $stmt->affected_rows === 0) {
            echo json_encode([
                "success" => false,
                "mensaje" => "No hubo cambios o el producto no está activo."
            ]);
        } else {
            echo json_encode([
                "success" => true,
                "mensaje" => $accion === "editar"
                    ? "Producto actualizado correctamente."
                    : "Producto guardado correctamente.",
                "id_producto" => $accion === "guardar"
                    ? $stmt->insert_id
                    : ($datos["id_producto"] ?? null)
            ]);
        }

    } else {

        if ($stmt->errno === 1062) {
            echo json_encode([
                "success" => false,
                "codigo_duplicado" => true,
                "mensaje" => "El código " . $codigo .
                    " ya está registrado. Utiliza otro código."
            ]);
        } else {
            echo json_encode([
                "success" => false,
                "mensaje" => "No se pudo guardar el producto."
            ]);
        }
    }

    $stmt->close();

// ==========================================
// CONSULTAR PRODUCTOS ACTIVOS
// ==========================================


} elseif ($metodo === "GET") {

    $estado = $_GET["estado"] ?? "Activo";

    if (!in_array($estado, ["Activo", "Inactivo"], true)) {
        $estado = "Activo";
    }

    $stmt = $conexion->prepare(
        "SELECT
        id_producto,
        codigo,
        nombre,
        descripcion,
        precio_venta,
        precio_compra,
        stock,
        stock_minimo,
        estado
         FROM producto
         WHERE estado = ?
         ORDER BY id_producto DESC"
    );

    if (!$stmt) {
        echo json_encode([
            "success" => false,
            "mensaje" => "Error al consultar los productos."
        ]);
        exit;
    }

    $stmt->bind_param("s", $estado);
    $stmt->execute();

    $resultado = $stmt->get_result();
    $productos = [];

    while ($fila = $resultado->fetch_assoc()) {
        $productos[] = $fila;
    }

    echo json_encode([
        "success" => true,
        "productos" => $productos
    ]);

    $stmt->close();

} else {

    http_response_code(405);

    echo json_encode([
        "success" => false,
        "mensaje" => "Método no permitido."
    ]);
}

$conexion->close();
?>