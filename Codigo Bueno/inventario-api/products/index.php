<?php
require_once '../config.php';

$conn = getDBConnection();


// ===================== GET =====================
if ($_SERVER['REQUEST_METHOD'] === 'GET') {

    $query = "SELECT p.*, c.name as categoryName, c.color as categoryColor 
              FROM products p 
              LEFT JOIN categories c ON p.category_id = c.id 
              ORDER BY p.created_at DESC";

    $result = $conn->query($query);
    $products = [];

    while ($row = $result->fetch_assoc()) {

        // 🔥 Tipos correctos
        $row['price'] = (float)$row['price'];
        $row['stock'] = (int)$row['stock'];
        $row['min_stock'] = (int)$row['min_stock'];
        $row['has_iva'] = isset($row['has_iva']) ? (bool)$row['has_iva'] : false;

        $products[] = $row;
    }

    sendResponse(['products' => $products]);
}


// ===================== POST =====================
elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {

    // 🔐 VALIDAR USUARIO
    try {
        $user = getAuthenticatedUser($conn);

        if ($user['role'] !== 'admin' && $user['role'] !== 'manager') {
            sendResponse(['error' => 'No tienes permisos'], 403);
        }
    } catch (Exception $e) {
        sendResponse(['error' => 'No autenticado'], 401);
    }

    $data = getJsonInput();

    // 🔥 VALIDACIÓN
    if (
        empty($data['name']) ||
        empty($data['sku']) ||
        !isset($data['price'])
    ) {
        sendResponse(['error' => 'Nombre, SKU y precio son requeridos'], 400);
    }

    // ===================== DATOS =====================
    $productId = generateId('prod');
    $name = trim($data['name']);
    $sku = trim($data['sku']);
    $description = $data['description'] ?? '';
    $price = (float)$data['price'];
    $stock = (int)($data['stock'] ?? 0);
    $minStock = (int)($data['minStock'] ?? 0);
    $categoryId = $data['categoryId'] ?? null;
    $productType = $data['productType'] ?? 'physical';
    $hasIVA = isset($data['hasIVA']) && $data['hasIVA'] ? 1 : 0;

    // 🔥 FIX NULL
    if ($categoryId === "") {
        $categoryId = null;
    }

    // ===================== INSERT =====================
    $stmt = $conn->prepare('
        INSERT INTO products 
        (id, name, sku, description, price, stock, min_stock, category_id, product_type, has_iva) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ');

    if (!$stmt) {
        sendResponse(['error' => 'Error en prepare', 'detail' => $conn->error], 500);
    }

    $stmt->bind_param(
        'ssssdiiisi',
        $productId,
        $name,
        $sku,
        $description,
        $price,
        $stock,
        $minStock,
        $categoryId,
        $productType,
        $hasIVA
    );

    // 🔥 AQUÍ ESTABA EL ERROR PRINCIPAL
    if (!$stmt->execute()) {
        sendResponse([
            'error' => 'Error al crear producto',
            'detail' => $stmt->error
        ], 500);
    }

    // ===================== GET PRODUCT =====================
    $stmt = $conn->prepare('SELECT * FROM products WHERE id = ?');
    $stmt->bind_param('s', $productId);
    $stmt->execute();

    $result = $stmt->get_result();
    $product = $result->fetch_assoc();

    // 🔥 convertir tipos
    if ($product) {
        $product['price'] = (float)$product['price'];
        $product['stock'] = (int)$product['stock'];
        $product['has_iva'] = (bool)$product['has_iva'];
    }

    sendResponse(['product' => $product]);
}
?>