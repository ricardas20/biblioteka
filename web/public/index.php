<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

function isVideoPath(string $path): bool
{
    $videoExt = ['mp4', 'webm', 'ogg', 'mov', 'm4v'];
    $ext = strtolower(pathinfo(parse_url($path, PHP_URL_PATH) ?? '', PATHINFO_EXTENSION));
    return in_array($ext, $videoExt, true);
}

try {
    $linksDbName = envValue('DB_LINKS_NAME', 'media_links_db');
    $db = connectDb($linksDbName);
    $query = 'SELECT id, title, media_type, path, blob_id, created_at FROM media_links ORDER BY id DESC';
    $result = $db->query($query);
    $items = $result ? $result->fetch_all(MYSQLI_ASSOC) : [];
} catch (Throwable $e) {
    $items = [];
    $error = $e->getMessage();
}
?>
<!doctype html>
<html lang="lt">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Media iš DB</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 24px; background: #f5f6fa; color: #1f2937; }
        h1 { margin-bottom: 8px; }
        .hint { margin-bottom: 20px; color: #4b5563; }
        .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
        .card { background: #fff; border-radius: 12px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08); padding: 12px; }
        .title { font-weight: 700; margin-bottom: 8px; }
        .meta { font-size: 12px; color: #6b7280; margin-top: 8px; word-break: break-all; }
        img, video { width: 100%; border-radius: 8px; background: #e5e7eb; max-height: 360px; object-fit: contain; }
        .error { padding: 10px; background: #fef2f2; border: 1px solid #ef4444; color: #991b1b; border-radius: 8px; margin-bottom: 20px; }
    </style>
</head>
<body>
    <h1>Media galerija per Docker</h1>
    <p class="hint">Šaltinis: `media_links_db` (keliai) + `media_blob_db` (BLOB failai).</p>

    <?php if (isset($error)): ?>
        <div class="error"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></div>
    <?php endif; ?>

    <div class="grid">
        <?php foreach ($items as $item): ?>
            <?php
                $path = (string) $item['path'];
                $mediaType = (string) $item['media_type'];
                $looksLikeVideo = $mediaType === 'video' || isVideoPath($path);
            ?>
            <article class="card">
                <div class="title"><?= htmlspecialchars((string) $item['title'], ENT_QUOTES, 'UTF-8') ?></div>

                <?php if ($looksLikeVideo): ?>
                    <video controls preload="metadata">
                        <source src="<?= htmlspecialchars($path, ENT_QUOTES, 'UTF-8') ?>">
                        Jūsų naršyklė nepalaiko video.
                    </video>
                <?php else: ?>
                    <img src="<?= htmlspecialchars($path, ENT_QUOTES, 'UTF-8') ?>" alt="Media elementas">
                <?php endif; ?>

                <div class="meta">
                    kelias: <?= htmlspecialchars($path, ENT_QUOTES, 'UTF-8') ?><br>
                    blob_id: <?= $item['blob_id'] === null ? 'NULL' : (int) $item['blob_id'] ?>
                </div>
            </article>
        <?php endforeach; ?>
    </div>
</body>
</html>
