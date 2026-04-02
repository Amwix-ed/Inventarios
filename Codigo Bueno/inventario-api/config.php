<?php
// Configuración de la base de datos MySQL
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'inventario_db');

// Habilitar CORS para React
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=UTF-8');

// Manejar preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Conexión a la base de datos
function getDBConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    
    if ($conn->connect_error) {
        http_response_code(500);
        echo json_encode([
            'error' => 'Error de conexión a base de datos',
            'details' => $conn->connect_error
        ]);
        exit();
    }
    
    $conn->set_charset('utf8mb4');
    return $conn;
}

// Generar ID único
function generateId($prefix) {
    return $prefix . '-' . time() . '-' . bin2hex(random_bytes(4));
}

// Obtener datos JSON del body
function getJsonInput() {
    return json_decode(file_get_contents('php://input'), true);
}

// Enviar respuesta JSON
function sendResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit();
}

// Obtener token de autorización
function getAuthToken() {
    $headers = getallheaders();
    if (isset($headers['Authorization'])) {
        return str_replace('Bearer ', '', $headers['Authorization']);
    }
    return null;
}

// Verificar usuario autenticado
function getAuthenticatedUser($conn) {
    $token = getAuthToken();
    
    if (!$token) {
        sendResponse(['error' => 'Token no proporcionado'], 401);
    }
    
    $stmt = $conn->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->bind_param('s', $token);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        sendResponse(['error' => 'Usuario no autorizado'], 401);
    }
    
    return $result->fetch_assoc();
}
?>
