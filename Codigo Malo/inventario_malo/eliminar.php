<?php
include("funciones.php");

$id = $_GET['id'];

eliminarProducto($id);

header("Location: productos.php");
?>