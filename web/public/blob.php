<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($id <= 0) {
    http_response_code(400);
    echo 'Neteisingas media ID.';
    exit;
}

try {
    $blobDbName = envValue('DB_BLOB_NAME', 'media_blob_db');
    $db = connectDb($blobDbName);
    $stmt = $db->prepare('SELECT file_name, mime_type, content FROM media_binary WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $result = $stmt->get_result();
    $row = $result->fetch_assoc();

    if (!$row) {
        http_response_code(404);
        echo 'Media nerasta.';
        exit;
    }

    header('Content-Type: ' . $row['mime_type']);
    header('Content-Disposition: inline; filename="' . basename($row['file_name']) . '"');
    echo $row['content'];
} catch (Throwable $e) {
    http_response_code(500);
    echo 'Klaida gaunant media: ' . htmlspecialchars($e->getMessage(), ENT_QUOTES, 'UTF-8');
}
