<?php
require_once '../config.php';

$conn = getDBConnection();
$user = getAuthenticatedUser($conn);

// Remover password
unset($user['password']);

sendResponse(['user' => $user]);
?>
