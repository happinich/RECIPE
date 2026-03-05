<?php
header("Content-Type: application/json; charset=UTF-8");

$conn = require 'db_config.php';

if (!isset($_GET['id'])) {
    echo json_encode(["success" => false, "error" => "ID가 없습니다."]);
    exit();
}

$id = intval($_GET['id']);
$stmt = $conn->prepare("SELECT * FROM visual_recipes WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();
$recipe = $result->fetch_assoc();

if ($recipe) {
    echo json_encode(["success" => true, "data" => $recipe]);
} else {
    echo json_encode(["success" => false, "error" => "레시피를 찾을 수 없습니다."]);
}

$stmt->close();
$conn->close();
?>
