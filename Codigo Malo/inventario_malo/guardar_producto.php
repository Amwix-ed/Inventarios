<?php
include("funciones.php");

$nombre = $_POST['nombre'];
$precio = $_POST['precio'];
$stock = $_POST['stock'];

crearProducto($nombre, $precio, $stock);

header("Location: productos.php");
?>