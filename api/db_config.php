<?php
// Load secure configuration
$config = require 'config.php';

// Configuration for Database connection
$servername = $config['db']['host'];
$username = $config['db']['user'];
$password = $config['db']['pass'];
$dbname = $config['db']['name'];

// Create MySQL connection (without db selection first)
$setup_conn = new mysqli($servername, $username, $password);

// Check connection
if ($setup_conn->connect_error) {
    die("Connection failed: " . $setup_conn->connect_error);
}

// Create database if it doesn't exist
$sql = "CREATE DATABASE IF NOT EXISTS $dbname";
if ($setup_conn->query($sql) !== TRUE) {
    die("Error creating database: " . $setup_conn->error);
}

$setup_conn->close();

// Now connect to the actual database
$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Database connection failed: " . $conn->connect_error);
}

// Ensure character encoding is utf8mb4 for emojis/korean text
$conn->set_charset("utf8mb4");

// Create the tables if they don't exist
$table_sql = "
CREATE TABLE IF NOT EXISTS visual_recipes (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    prompt TEXT NOT NULL,
    recipe_text TEXT NOT NULL,
    image_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
";

if ($conn->query($table_sql) !== TRUE) {
    die("Error creating table: " . $conn->error);
}

return $conn;
?>
