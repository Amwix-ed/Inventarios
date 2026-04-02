<?php
require_once '../config.php';

$conn = getDBConnection();

$result = $conn->query('SELECT * FROM products');
$products = [];
$totalValue = 0;
$totalStock = 0;
$lowStockProducts = 0;

while ($row = $result->fetch_assoc()) {
    $products[] = $row;
    $totalValue += $row['stock'] * $row['price'];
    $totalStock += $row['stock'];
    
    if ($row['stock'] < $row['min_stock']) {
        $lowStockProducts++;
    }
}

sendResponse([
    'totalValue' => $totalValue,
    'totalProducts' => count($products),
    'totalStock' => $totalStock,
    'lowStockProducts' => $lowStockProducts,
    'products' => $products
]);
?>
