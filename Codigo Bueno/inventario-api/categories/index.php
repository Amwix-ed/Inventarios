<?php
require_once '../config.php';

$conn = getDBConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Obtener todas las categorías
    $result = $conn->query('SELECT * FROM categories ORDER BY name');
    $categories = [];
    
    while ($row = $result->fetch_assoc()) {
        $categories[] = $row;
    }
    
    sendResponse(['categories' => $categories]);
    
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Crear categoría
    $user = getAuthenticatedUser($conn);
    
    if ($user['role'] !== 'admin' && $user['role'] !== 'manager') {
        sendResponse(['error' => 'No tienes permisos para crear categorías'], 403);
    }
    
    $data = getJsonInput();
    
    if (!isset($data['name'])) {
        sendResponse(['error' => 'El nombre es requerido'], 400);
    }
    
    $categoryId = generateId('cat');
    $name = $data['name'];
    $description = $data['description'] ?? '';
    $color = $data['color'] ?? '#3B82F6';
    
    $stmt = $conn->prepare('INSERT INTO categories (id, name, description, color) VALUES (?, ?, ?, ?)');
    $stmt->bind_param('ssss', $categoryId, $name, $description, $color);
    
    if (!$stmt->execute()) {
        sendResponse(['error' => 'Error al crear categoría'], 500);
    }
    
    // Obtener la categoría creada
    $stmt = $conn->prepare('SELECT * FROM categories WHERE id = ?');
    $stmt->bind_param('s', $categoryId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    sendResponse(['category' => $result->fetch_assoc()]);
}
?>
