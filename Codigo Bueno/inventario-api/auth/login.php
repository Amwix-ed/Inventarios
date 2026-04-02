<?php
require_once '../config.php';

$conn = getDBConnection();
$data = getJsonInput();

$email = $data['email'] ?? null;
$password = $data['password'] ?? null;

if (!$email || !$password) {
    sendResponse(['error' => 'Email y password son requeridos'], 400);
}

$stmt = $conn->prepare('SELECT * FROM users WHERE email = ?');
$stmt->bind_param('s', $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    sendResponse(['error' => 'Email no encontrado. Verifica tus credenciales o regístrate.'], 401);
}

$user = $result->fetch_assoc();

if ($user['password'] !== $password) {
    sendResponse(['error' => 'Contraseña incorrecta'], 401);
}

// Remover password de la respuesta
unset($user['password']);

sendResponse([
    'access_token' => $user['id'],
    'user' => $user
]);
?>
