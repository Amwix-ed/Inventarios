<?php
include("funciones.php");
$productos = obtenerProductos();
?>

<link rel="stylesheet" href="estilos.css">

<div class="container">
    <h1>📦 Gestión de Productos</h1>

    <!-- FORMULARIO -->
    <div class="card">
        <h3>➕ Nuevo Producto</h3>

        <form method="POST" action="guardar_producto.php">
            <input name="nombre" placeholder="Nombre del producto">
            <input name="precio" placeholder="Precio">
            <input name="stock" placeholder="Stock">

            <button>Guardar</button>
        </form>
    </div>

    <!-- LISTA -->
    <div class="grid">
        <?php while($p = $productos->fetch_assoc()) { ?>

            <div class="card <?php echo ($p['stock'] < 5) ? 'stock-bajo' : 'stock-ok'; ?>">

                <h2><?php echo $p['nombre']; ?></h2>

                <p><strong>💰 Precio:</strong> $<?php echo $p['precio']; ?></p>
                <p><strong>📦 Stock:</strong> <?php echo $p['stock']; ?></p>

                <?php if($p['stock'] < 5) { ?>
                    <p style="color:red;">⚠ Stock bajo</p>
                <?php } ?>

                <a href="eliminar.php?id=<?php echo $p['id']; ?>">
                    <button class="btn-danger">Eliminar</button>
                </a>

            </div>

        <?php } ?>
    </div>
</div>