<?php
$conn = new mysqli("localhost", "root", "", "inventario_malo");

function getConn() {
    global $conn; // ❌ mala práctica
    return $conn;
}
?>