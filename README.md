# 2 DB + 2 phpMyAdmin + Node.js svetaine

Projektas dabar veikia taip:
- Docker paleidzia 2 atskirus MySQL konteinerius:
  - `media_blob_db` (BLOB failu turinys)
  - `media_links_db` (tik keliai/nuorodos)
- Kiekvienam MySQL yra atskiras phpMyAdmin:
  - `http://localhost:8081` (BLOB DB)
  - `http://localhost:8082` (LINKS DB)
- Svetaine paleidziama atskirai per `Node.js` (`http://localhost:3000`)

## 1) Paleisti Docker duombazes

`C:\Users\ricar\OneDrive\Stalinis kompiuteris\media-db-docker-site`

```bash
docker compose up -d
```

## 2) Paleisti Node.js svetaine

```bash
cd node-app
npm install
npm start
```

Atidaryk: `http://localhost:3000`

## phpMyAdmin prisijungimai

### phpMyAdmin #1 (BLOB)
- URL: `http://localhost:8081`
- serveris: `db_blob`
- user: `root`
- pass: `blobroot123`

### phpMyAdmin #2 (LINKS)
- URL: `http://localhost:8082`
- serveris: `db_links`
- user: `root`
- pass: `linksroot123`

## Lenteles

- BLOB: `media_blob_db.media_binary`
- Keliai: `media_links_db.media_links`
