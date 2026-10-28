<?php

// ==========================================
// GUARDIA DE SEGURIDAD
// ==========================================

session_start();

function requerirRol(array $rolesPermitidos) {

    // ¿Hay sesión en el servidor?
    if (!isset($_SESSION["id_usuario"])) {

        http_response_code(401);

        echo json_encode([
            "success" => false,
            "mensaje" => "Debes iniciar sesión."
        ]);

        exit;
    }

    // ¿Su rol tiene permiso?
    if (!in_array($_SESSION["rol"], $rolesPermitidos, true)) {

        http_response_code(403);

        echo json_encode([
            "success" => false,
            "mensaje" => "No tienes permiso para realizar esta acción."
        ]);

        exit;
    }
}

?>