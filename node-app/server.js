const express = require("express");
const path = require("path");
const fs = require("fs/promises");
const mysql = require("mysql2/promise");

const app = express();
const PORT = Number(process.env.PORT) || 3001;

const blobPool = mysql.createPool({
  host: "127.0.0.1",
  port: 3307,
  user: "blobuser",
  password: "blobpass123",
  database: "media_blob_db",
  waitForConnections: true,
  connectionLimit: 10,
});

const linksPool = mysql.createPool({
  host: "127.0.0.1",
  port: 3308,
  user: "linksuser",
  password: "linkspass123",
  database: "media_links_db",
  waitForConnections: true,
  connectionLimit: 10,
});

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const demoAssets = [
  {
    title: "House image",
    fileName: "house.webp",
    mimeType: "image/webp",
  },
  {
    title: "Castle image",
    fileName: "castle.png",
    mimeType: "image/png",
  },
];

async function ensureDemoData() {
  const assetBaseDir = path.join(__dirname, "uploads");
  const insertedBlobIds = [];

  for (const asset of demoAssets) {
    const fullPath = path.join(assetBaseDir, asset.fileName);
    const content = await fs.readFile(fullPath);

    const [existingBlob] = await blobPool.query(
      "SELECT id FROM media_binary WHERE file_name = ? LIMIT 1",
      [asset.fileName]
    );

    let blobId;
    if (existingBlob.length) {
      blobId = existingBlob[0].id;
      await blobPool.query(
        "UPDATE media_binary SET mime_type = ?, content = ? WHERE id = ?",
        [asset.mimeType, content, blobId]
      );
    } else {
      const [insertResult] = await blobPool.query(
        "INSERT INTO media_binary (file_name, mime_type, content) VALUES (?, ?, ?)",
        [asset.fileName, asset.mimeType, content]
      );
      blobId = insertResult.insertId;
    }

    insertedBlobIds.push({ title: asset.title, blobId });
  }

  await linksPool.query("DELETE FROM media_links");
  await blobPool.query("DELETE FROM media_binary WHERE file_name NOT IN (?, ?)", [
    "house.webp",
    "castle.png",
  ]);

  for (const item of insertedBlobIds) {
    await linksPool.query(
      "INSERT INTO media_links (title, media_type, path, blob_id) VALUES (?, 'image', ?, ?)",
      [item.title, `/blob/${item.blobId}`, item.blobId]
    );
  }
}

function detectVideo(pathValue, mediaType) {
  if (mediaType === "video") return true;
  const ext = (pathValue.split("?")[0].split(".").pop() || "").toLowerCase();
  return ["mp4", "webm", "ogg", "mov", "m4v"].includes(ext);
}

app.get("/blob/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send("Neteisingas BLOB ID");
  }

  try {
    const [rows] = await blobPool.query(
      "SELECT file_name, mime_type, content FROM media_binary WHERE id = ? LIMIT 1",
      [id]
    );

    if (!rows.length) {
      return res.status(404).send("BLOB media nerasta");
    }

    const row = rows[0];
    res.setHeader("Content-Type", row.mime_type);
    res.setHeader("Content-Disposition", `inline; filename="${row.file_name}"`);
    return res.send(row.content);
  } catch (error) {
    return res.status(500).send(`Klaida gaunant BLOB media: ${error.message}`);
  }
});

app.get("/download/:linkId", async (req, res) => {
  const linkId = Number(req.params.linkId);
  if (!Number.isInteger(linkId) || linkId <= 0) {
    return res.status(400).send("Invalid link id");
  }

  try {
    const [linkRows] = await linksPool.query(
      "SELECT id, title, path, blob_id FROM media_links WHERE id = ? LIMIT 1",
      [linkId]
    );

    if (!linkRows.length) {
      return res.status(404).send("Link not found");
    }

    const linkRow = linkRows[0];
    const pathMatch = /^\/blob\/(\d+)$/.exec(linkRow.path || "");
    const resolvedBlobId = linkRow.blob_id ?? (pathMatch ? Number(pathMatch[1]) : null);

    if (!Number.isInteger(resolvedBlobId) || resolvedBlobId <= 0) {
      return res.status(400).send("Link does not point to a blob record");
    }

    const [blobRows] = await blobPool.query(
      "SELECT file_name, mime_type, content FROM media_binary WHERE id = ? LIMIT 1",
      [resolvedBlobId]
    );

    if (!blobRows.length) {
      return res.status(404).send("Blob record not found");
    }

    const blob = blobRows[0];
    res.setHeader("Content-Type", blob.mime_type);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${blob.file_name}"`
    );
    return res.send(blob.content);
  } catch (error) {
    return res.status(500).send(`Download failed: ${error.message}`);
  }
});

app.get("/", async (req, res) => {
  try {
    const [items] = await linksPool.query(
      "SELECT id, title, media_type, path, blob_id, created_at FROM media_links ORDER BY id DESC"
    );

    const rows = items
      .map((item) => {
        return `
          <tr>
            <td><a href="/download/${item.id}">${item.title}</a></td>
            <td><code>${item.path}</code></td>
            <td>${item.blob_id === null ? "NULL" : item.blob_id}</td>
          </tr>
        `;
      })
      .join("");

    const html = `
      <!doctype html>
      <html lang="lt">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Node.js Media Links</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 24px; background: #f5f6fa; color: #1f2937; }
          table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; }
          th, td { text-align: left; padding: 12px; border-bottom: 1px solid #e5e7eb; }
          th { background: #f3f4f6; }
          a { color: #2563eb; text-decoration: none; font-weight: 600; }
          a:hover { text-decoration: underline; }
          code { background: #f3f4f6; padding: 2px 6px; border-radius: 6px; }
        </style>
      </head>
      <body>
        <h1>Media links</h1>
        <p>Data comes from <b>media_links_db</b>. Click a title to download file from <b>media_blob_db</b>.</p>
        <table>
          <thead>
            <tr>
              <th>Title (click to download)</th>
              <th>Link path</th>
              <th>Blob id</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
      </html>
    `;

    res.send(html);
  } catch (error) {
    res.status(500).send(`Klaida gaunant media list: ${error.message}`);
  }
});

async function startServer() {
  try {
    await ensureDemoData();
    const server = app.listen(PORT, () => {
      console.log(`Node server started: http://localhost:${PORT}`);
    });
    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        const nextPort = PORT + 1;
        app.listen(nextPort, () => {
          console.log(`Port ${PORT} is busy, started on http://localhost:${nextPort}`);
        });
        return;
      }
      throw error;
    });
  } catch (error) {
    console.error(`Failed to prepare demo data: ${error.message}`);
    process.exit(1);
  }
}

startServer();
