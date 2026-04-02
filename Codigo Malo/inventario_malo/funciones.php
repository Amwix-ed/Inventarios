<?php
include("conexion.php");

function obtenerProductos() {
    $conn = getConn();
    $sql = "SELECT * FROM productos";
    return $conn->query($sql); // ❌ retorna directo result
}

function crearProducto($nombre, $precio, $stock) {
    $conn = getConn();
    $sql = "INSERT INTO productos (nombre, precio, stock)
            VALUES ('$nombre', '$precio', '$stock')"; // ❌ SQL injection
    return $conn->query($sql);
}

function eliminarProducto($id) {
    $conn = getConn();
    $sql = "DELETE FROM productos WHERE id=$id"; // ❌ peligroso
    return $conn->query($sql);
}
?>