<?php
require_once '../config.php';

$conn = getDBConnection();
$productId = $_GET['productId'] ?? null;

if (!$productId) {
    sendResponse(['error' => 'ID de producto requerido'], 400);
}

$stmt = $conn->prepare('SELECT * FROM movements WHERE product_id = ? ORDER BY created_at DESC');
$stmt->bind_param('s', $productId);
$stmt->execute();
$result = $stmt->get_result();

$movements = [];
while ($row = $result->fetch_assoc()) {
    $movements[] = $row;
}

sendResponse(['movements' => $movements]);
?>
