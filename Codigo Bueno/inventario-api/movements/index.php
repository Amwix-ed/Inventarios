<?php
require_once '../config.php';

$conn = getDBConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Obtener todos los movimientos
    $query = "SELECT m.*, u.name as userName 
              FROM movements m 
              LEFT JOIN users u ON m.created_by = u.id 
              ORDER BY m.created_at DESC";
    
    $result = $conn->query($query);
    $movements = [];
    
    while ($row = $result->fetch_assoc()) {
        $movements[] = $row;
    }
    
    sendResponse(['movements' => $movements]);
    
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Crear movimiento
    $user = getAuthenticatedUser($conn);
    $data = getJsonInput();
    
    if (!isset($data['productId']) || !isset($data['type']) || !isset($data['quantity'])) {
        sendResponse(['error' => 'productId, type y quantity son requeridos'], 400);
    }
    
    // Obtener producto
    $stmt = $conn->prepare('SELECT * FROM products WHERE id = ?');
    $stmt->bind_param('s', $data['productId']);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        sendResponse(['error' => 'Producto no encontrado'], 404);
    }
    
    $product = $result->fetch_assoc();
    
    // Calcular nuevo stock
    $newStock = $product['stock'];
    if ($data['type'] === 'in') {
        $newStock += $data['quantity'];
    } elseif ($data['type'] === 'out') {
        $newStock -= $data['quantity'];
        if ($newStock < 0) {
            sendResponse(['error' => 'Stock insuficiente'], 400);
        }
    }
    
    // Crear movimiento
    $movementId = generateId('mov');
    $reason = $data['reason'] ?? '';
    
    $stmt = $conn->prepare('INSERT INTO movements (id, product_id, product_name, type, quantity, reason, created_by, user_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->bind_param('ssssssss', 
        $movementId, 
        $data['productId'], 
        $product['name'], 
        $data['type'], 
        $data['quantity'], 
        $reason, 
        $user['id'], 
        $user['name']
    );
    
    if (!$stmt->execute()) {
        sendResponse(['error' => 'Error al crear movimiento'], 500);
    }
    
    // Actualizar stock del producto
    $stmt = $conn->prepare('UPDATE products SET stock = ? WHERE id = ?');
    $stmt->bind_param('is', $newStock, $product['id']);
    $stmt->execute();
    
    // Obtener el movimiento creado
    $stmt = $conn->prepare('SELECT * FROM movements WHERE id = ?');
    $stmt->bind_param('s', $movementId);
    $stmt->execute();
    $movementResult = $stmt->get_result();
    
    // Obtener el producto actualizado
    $stmt = $conn->prepare('SELECT * FROM products WHERE id = ?');
    $stmt->bind_param('s', $product['id']);
    $stmt->execute();
    $productResult = $stmt->get_result();
    
    sendResponse([
        'movement' => $movementResult->fetch_assoc(),
        'product' => $productResult->fetch_assoc()
    ]);
}
?>
