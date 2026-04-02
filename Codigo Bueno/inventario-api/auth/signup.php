<?php
require_once '../config.php';

$conn = getDBConnection();
$data = getJsonInput();

$email = $data['email'] ?? null;
$password = $data['password'] ?? null;
$name = $data['name'] ?? null;
$role = $data['role'] ?? 'user';

if (!$email || !$password || !$name) {
    sendResponse(['error' => 'Email, password y name son requeridos'], 400);
}

// Verificar si el usuario ya existe
$stmt = $conn->prepare('SELECT * FROM users WHERE email = ?');
$stmt->bind_param('s', $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    sendResponse(['error' => 'El email ya está registrado. Por favor inicia sesión.'], 400);
}

// Crear nuevo usuario
$userId = generateId('user');
$stmt = $conn->prepare('INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)');
$stmt->bind_param('sssss', $userId, $email, $password, $name, $role);

if (!$stmt->execute()) {
    sendResponse(['error' => 'Error al crear usuario'], 500);
}

// Obtener el usuario recién creado
$stmt = $conn->prepare('SELECT id, email, name, role, created_at FROM users WHERE id = ?');
$stmt->bind_param('s', $userId);
$stmt->execute();
$result = $stmt->get_result();
$newUser = $result->fetch_assoc();

sendResponse([
    'message' => 'Usuario creado exitosamente',
    'user' => $newUser
]);
?>
