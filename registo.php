<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
function responder($ok, $msg, $extra = []) {
    echo json_encode(array_merge(['ok' => $ok, 'mensagem' => $msg], $extra));
    exit;
}
$host = "localhost";
$dbname = "test";
$dbuser = "root";
$dbpass = "";

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $dbuser,
        $dbpass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $username = trim($_POST["username"] ?? "");
    $email    = trim($_POST["email"] ?? "");
    $password = $_POST["password"] ?? "";
    
    if (strlen($username) < 3) responder(false, "Nome de utilizador inválido.");
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) responder(false, "Email inválido.");
    if (strlen($password) < 8) responder(false, "A palavra-passe deve ter pelo menos 8 caracteres.");

    $passwordHash = password_hash($password,  PASSWORD_DEFAULT );

    $sql = "INSERT INTO users (username,email, password)
            VALUES (:username, :email, :password)";

    $statement = $pdo->prepare($sql);
    $statement->execute([
        ":username" => $username,
        ":email" => $email,
        ":password" => $passwordHash
    ]);
     session_regenerate_id(true);
    $_SESSION['user_id']  = $pdo->lastInsertId();
    $_SESSION['username'] = $username;

    responder(true, "Registo completo!", ['redirect' => 'index.php']);
} catch (PDOException $e) {
    // 23000 = violação de UNIQUE (email/username já existe)
    if ($e->getCode() === '23000') {
        responder(false, "Esse email ou nome de utilizador já está registado.");
    }
    responder(false, "Erro na base de dados.");
}