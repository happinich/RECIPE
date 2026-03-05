<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

// Load secure configuration
$config = require 'config.php';
// Read Database Connection
$conn = require 'db_config.php';

// Retrieve Request Payload
$data = json_decode(file_get_contents("php://input"));

if (!isset($data->food) || empty(trim($data->food))) {
    echo json_encode(["success" => false, "error" => "음식 이름을 입력해주세요."]);
    exit();
}

$food = htmlspecialchars(trim($data->food));
$lang = isset($data->lang) && $data->lang === 'ko' ? 'Korean' : 'English';

// --- STEP 1: Gemini 3 Flash Preview API Call ---
$gemini_api_key = $config['gemini_api_key'];
$gemini_model_url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=" . $gemini_api_key;

$promptStr = "사용자가 '{$food}'의 레시피를 원합니다.\n" .
             "JSON 형식으로 아래 구조에 맞춰 응답해주세요.\n\n" .
             "{\n" .
             "  \"title\": \"요리 제목\",\n".
             "  \"recipe\": \"마크다운 형식을 활용하여 맛깔나게 작성된 레시피 설명 및 순서 (bullet points 등 사용)\",\n".
             "  \"image_prompt\": \"이 요리를 스케치 노트(그래픽 레코딩) 스타일로 표현하기 위한 상세한 영문 프롬프트. 중요: 이미지 내부의 텍스트(라벨, 설명 등)는 반드시 '{$lang}'으로 작성하도록 명시하세요.\"\n".
             "}\n\n" .
             "반드시 JSON 객체 하나만 반환하세요. 마크다운 ```json 등의 래퍼는 제외해주세요.";

$gemini_payload = json_encode([
    "contents" => [
        [
            "parts" => [
                ["text" => $promptStr]
            ]
        ]
    ],
    "generationConfig" => [
        "temperature" => 0.7,
         // We might try forcing JSON response if model supports it
        "responseMimeType" => "application/json"
    ]
]);

$ch = curl_init($gemini_model_url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $gemini_payload);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // For AWS standard environments

$gemini_response = curl_exec($ch);
$gemini_error = curl_error($ch);
curl_close($ch);

if ($gemini_error || !$gemini_response) {
    echo json_encode(["success" => false, "error" => "Gemini API 호출에 실패했습니다."]);
    exit();
}

$gemini_data = json_decode($gemini_response, true);

if (!isset($gemini_data['candidates'][0]['content']['parts'][0]['text'])) {
    echo json_encode(["success" => false, "error" => "AI 응답 형식이 올바르지 않습니다.", "raw" => $gemini_data]);
    exit();
}

$ai_text = $gemini_data['candidates'][0]['content']['parts'][0]['text'];

// Remove any markdown fencing if it exists
$ai_text = preg_replace('/```json\s*(.*?)\s*```/s', '$1', $ai_text);

$ai_json = json_decode(trim($ai_text), true);

if (!$ai_json || !isset($ai_json['recipe'])) {
    echo json_encode(["success" => false, "error" => "JSON 변환 실패", "raw_text" => $ai_text]);
    exit();
}

$title = $ai_json['title'];
$recipe_text = $ai_json['recipe'];
$image_prompt_raw = $ai_json['image_prompt'];

// --- STEP 2: Nano Banana Pro Image Generation ---
$image_model_url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent?key=" . $gemini_api_key;

$imgen_payload = json_encode([
    "contents" => [
        [
            "parts" => [
                ["text" => $image_prompt_raw . ", graphic recording style, sketch note, high quality, professional artistic style"]
            ]
        ]
    ]
]);

$ch2 = curl_init($image_model_url);
curl_setopt($ch2, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch2, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
curl_setopt($ch2, CURLOPT_POST, true);
curl_setopt($ch2, CURLOPT_POSTFIELDS, $imgen_payload);
curl_setopt($ch2, CURLOPT_SSL_VERIFYPEER, false);

$imgen_response = curl_exec($ch2);
$imgen_error = curl_error($ch2);
curl_close($ch2);

if ($imgen_error || !$imgen_response) {
    // Fallback to pollinations if Gemini Image fails
    $encoded_prompt = urlencode($image_prompt_raw . ", graphic recording style, sketch note, high quality");
    $image_url = "https://image.pollinations.ai/prompt/" . $encoded_prompt . "?width=800&height=800&nologo=true&seed=" . rand(1, 99999);
} else {
    $imgen_json = json_decode($imgen_response, true);
    if (isset($imgen_json['candidates'][0]['content']['parts'][0]['inlineData']['data'])) {
        $base64_image = $imgen_json['candidates'][0]['content']['parts'][0]['inlineData']['data'];
        $mime_type = $imgen_json['candidates'][0]['content']['parts'][0]['inlineData']['mimeType'] ?? 'image/png';
        
        $extension = 'png';
        if (strpos($mime_type, 'jpeg') !== false) $extension = 'jpg';
        
        $file_name = 'recipe_' . time() . '_' . uniqid() . '.' . $extension;
        $file_path = __DIR__ . '/../images/' . $file_name;
        
        if (file_put_contents($file_path, base64_decode($base64_image))) {
            $image_url = 'https://happinich.shop/RECIPE/images/' . $file_name;
        } else {
            // Fallback
            $encoded_prompt = urlencode($image_prompt_raw . ", graphic recording style, sketch note, high quality");
            $image_url = "https://image.pollinations.ai/prompt/" . $encoded_prompt . "?width=800&height=800&nologo=true&seed=" . rand(1, 99999);
        }
    } else {
        // Fallback
        $encoded_prompt = urlencode($image_prompt_raw . ", graphic recording style, sketch note, high quality");
        $image_url = "https://image.pollinations.ai/prompt/" . $encoded_prompt . "?width=800&height=800&nologo=true&seed=" . rand(1, 99999);
    }
}

// --- STEP 3: Save to Database ---
$stmt = $conn->prepare("INSERT INTO visual_recipes (title, prompt, recipe_text, image_url) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssss", $title, $image_prompt_raw, $recipe_text, $image_url);

if ($stmt->execute()) {
    $inserted_id = $stmt->insert_id;
    echo json_encode([
        "success" => true,
        "data" => [
            "id" => $inserted_id,
            "title" => $title,
            "recipeText" => $recipe_text,
            "imageUrl" => $image_url,
            "promptUsed" => $image_prompt_raw
        ]
    ]);
} else {
    echo json_encode(["success" => false, "error" => "데이터베이스 저장에 실패했습니다."]);
}

$stmt->close();
$conn->close();
?>
