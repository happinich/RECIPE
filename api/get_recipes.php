<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");

// Read Database Connection
$conn = require 'db_config.php';

// Fetch recipes ordered by newest first
$sql = "SELECT id, title, recipe_text, image_url, created_at FROM visual_recipes ORDER BY created_at DESC";
$result = $conn->query($sql);

$recipes = [];

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $recipes[] = $row;
    }
}

echo json_encode([
    "success" => true,
    "data" => $recipes
]);

$conn->close();
?>
