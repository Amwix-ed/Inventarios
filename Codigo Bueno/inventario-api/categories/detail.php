<?php
require_once '../config.php';

$conn = getDBConnection();
$categoryId = $_GET['id'] ?? null;

if (!$categoryId) {
    sendResponse(['error' => 'ID de categoría requerido'], 400);
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    // Eliminar categoría
    $user = getAuthenticatedUser($conn);
    
    if ($user['role'] !== 'admin') {
        sendResponse(['error' => 'Solo los administradores pueden eliminar categorías'], 403);
    }
    
    $stmt = $conn->prepare('DELETE FROM categories WHERE id = ?');
    $stmt->bind_param('s', $categoryId);
    
    if (!$stmt->execute()) {
        sendResponse(['error' => 'Error al eliminar categoría'], 500);
    }
    
    sendResponse(['message' => 'Categoría eliminada exitosamente']);
}
?>
