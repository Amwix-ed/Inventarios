<?php
include("conexion.php");

$result = $conn->query("SELECT COUNT(*) as total FROM productos");
$row = $result->fetch_assoc();
?>

<link rel="stylesheet" href="estilos.css">

<div class="container">
    <h1>📊 Dashboard</h1>

    <div class="card" style="text-align:center; font-size:20px;">
        Total productos: <strong><?php echo $row['total']; ?></strong>
    </div>

    <a href="productos.php">
        <button style="width:100%;">Ir a productos</button>
    </a>
</div>