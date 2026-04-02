<?php
require_once '../config.php';

$conn = getDBConnection();

// 🔥 Validar ID
$productId = $_GET['id'] ?? null;

if (!$productId) {
    sendResponse(['error' => 'ID de producto requerido'], 400);
    exit;
}

// ================= GET =================
if ($_SERVER['REQUEST_METHOD'] === 'GET') {

    $stmt = $conn->prepare('
        SELECT p.*, c.name as categoryName, c.color as categoryColor
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = ?
    ');

    $stmt->bind_param('s', $productId);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        sendResponse(['error' => 'Producto no encontrado'], 404);
        exit;
    }

    sendResponse(['product' => $result->fetch_assoc()]);
}


// ================= PUT =================
elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {

    $user = getAuthenticatedUser($conn);

    // 🔥 ROLES (Admin y Manager)
    if (!in_array($user['role'], ['admin', 'manager'])) {
        sendResponse(['error' => 'No tienes permisos para editar productos'], 403);
        exit;
    }

    $data = getJsonInput();

    // 🔥 VALIDACIONES
    if (
        !isset($data['name']) ||
        !isset($data['sku']) ||
        !isset($data['price'])
    ) {
        sendResponse(['error' => 'Nombre, SKU y precio son obligatorios'], 400);
        exit;
    }

    // 🔥 LIMPIEZA DE DATOS
    $name = $data['name'];
    $sku = $data['sku'];
    $description = $data['description'] ?? '';
    $price = floatval($data['price']);
    $stock = intval($data['stock'] ?? 0);
    $minStock = intval($data['minStock'] ?? 0);
    $categoryId = $data['categoryId'] ?? null;
    $productType = $data['productType'] ?? 'physical';

    $stmt = $conn->prepare('
        UPDATE products 
        SET name = ?, sku = ?, description = ?, price = ?, stock = ?, min_stock = ?, category_id = ?, product_type = ?
        WHERE id = ?
    ');

    $stmt->bind_param(
        'sssdiisss',
        $name,
        $sku,
        $description,
        $price,
        $stock,
        $minStock,
        $categoryId,
        $productType,
        $productId
    );

    if (!$stmt->execute()) {
        sendResponse(['error' => 'Error al actualizar producto'], 500);
        exit;
    }

    // 🔥 RETORNAR PRODUCTO ACTUALIZADO
    $stmt = $conn->prepare('SELECT * FROM products WHERE id = ?');
    $stmt->bind_param('s', $productId);
    $stmt->execute();
    $result = $stmt->get_result();

    sendResponse(['product' => $result->fetch_assoc()]);
}


// ================= DELETE =================
elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {

    $user = getAuthenticatedUser($conn);

    // 🔥 SOLO ADMIN
    if ($user['role'] !== 'admin') {
        sendResponse(['error' => 'Solo administradores pueden eliminar'], 403);
        exit;
    }

    $stmt = $conn->prepare('DELETE FROM products WHERE id = ?');
    $stmt->bind_param('s', $productId);

    if (!$stmt->execute()) {
        sendResponse(['error' => 'Error al eliminar producto'], 500);
        exit;
    }

    sendResponse(['message' => 'Producto eliminado correctamente']);
}
?>