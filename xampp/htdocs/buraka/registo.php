<?php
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
    if (strlen($username) < 3) {
    exit("Nome de utilizador inválido.");
}
    $email = trim($_POST["email"] ?? "");
    $password = $_POST["password"] ?? "";
     if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        exit("Email inválido.");
    }

    if (strlen($password) < 8) {
        exit("A password deve ter pelo menos 8 caracteres.");
    }

    $passwordHash = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    $sql = "INSERT INTO users (username,email, password)
            VALUES (:username, :email, :password)";

    $statement = $pdo->prepare($sql);
    $statement->execute([
        ":username" => $username,
        ":email" => $email,
        ":password" => $passwordHash
    ]);

    echo "Registo completo.";
} catch (PDOException $error) {
    echo "Database error: " . $error->getMessage();
}
?>