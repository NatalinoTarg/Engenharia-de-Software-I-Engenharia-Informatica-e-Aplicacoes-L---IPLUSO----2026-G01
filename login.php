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

    $email    = trim($_POST["email"] ?? "");
    $password = $_POST["password"] ?? "";

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === "") {
        responder(false, "Email ou palavra-passe incorretos.");
    }

    $stmt = $pdo->prepare("SELECT id, username, password FROM users WHERE email = :email LIMIT 1");
    $stmt->execute([":email" => $email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // Mesma mensagem para email inexistente e palavra-passe errada,
    // para não revelar que emails estão registados.
    if (!$user || !password_verify($password, $user['password'])) {
        responder(false, "Email ou palavra-passe incorretos.");
    }

    session_regenerate_id(true);
    $_SESSION['user_id']  = $user['id'];
    $_SESSION['username'] = $user['username'];

    responder(true, "Sessão iniciada!", ['redirect' => 'index.php']);

} catch (PDOException $e) {
    responder(false, "Erro na base de dados.");
}