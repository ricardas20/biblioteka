CREATE DATABASE IF NOT EXISTS media_blob_db;
CREATE DATABASE IF NOT EXISTS media_links_db;

CREATE TABLE IF NOT EXISTS media_blob_db.media_binary (
  id INT AUTO_INCREMENT PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  content LONGBLOB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS media_links_db.media_links (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  media_type ENUM('image', 'video') NOT NULL,
  path VARCHAR(500) NOT NULL,
  blob_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO media_blob_db.media_binary (file_name, mime_type, content)
VALUES
(
  'blob-sample.svg',
  'image/svg+xml',
  UNHEX(
    HEX('<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
  <rect width="640" height="360" fill="#20263a"/>
  <text x="40" y="170" fill="#ffffff" font-size="36" font-family="Arial">BLOB media image</text>
  <text x="40" y="220" fill="#8ec5ff" font-size="24" font-family="Arial">Loaded from media_blob_db</text>
</svg>')
  )
);

INSERT INTO media_links_db.media_links (title, media_type, path, blob_id)
VALUES
('Paveikslėlis iš BLOB DB', 'image', 'blob.php?id=1', 1),
('Paveikslėlis iš kelio', 'image', 'uploads/sample-path.svg', NULL);
