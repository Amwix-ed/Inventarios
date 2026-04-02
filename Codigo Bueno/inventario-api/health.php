<?php
require_once 'config.php';

try {
    $conn = getDBConnection();
    
    $result = $conn->query('SELECT COUNT(*) as count FROM users');
    $row = $result->fetch_assoc();
    
    sendResponse([
        'status' => 'ok',
        'database' => 'connected',
        'users' => $row['count'],
        'timestamp' => date('c')
    ]);
} catch (Exception $e) {
    sendResponse([
        'status' => 'error',
        'database' => 'disconnected',
        'error' => $e->getMessage()
    ], 500);
}
?>
