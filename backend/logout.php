<?php
header("Content-Type: application/json; charset=UTF-8");
session_start();

$_SESSION = [];
session_destroy();

echo json_encode(["exito" => true]);
?>