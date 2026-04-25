CREATE DATABASE IF NOT EXISTS media_links_db;
USE media_links_db;

CREATE TABLE IF NOT EXISTS media_links (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  media_type ENUM('image', 'video') NOT NULL,
  path VARCHAR(500) NOT NULL,
  blob_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO media_links (title, media_type, path, blob_id)
VALUES
('Paveikslėlis iš BLOB DB', 'image', '/blob/1', 1),
('Paveikslėlis iš kelio', 'image', '/uploads/sample-path.svg', NULL);
