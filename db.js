const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "blog.db"));

// Создаём таблицу, если её ещё нет
db.exec(`
  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL DEFAULT '',
    is_published BOOLEAN NOT NULL DEFAULT 0,
    published_at TEXT DEFAULT NULL
  )
`);

// SQLite хранит BOOLEAN как 0/1 — приводим к true/false для JSON
function formatArticle(row) {
  if (!row) return null;
  return {
    ...row,
    is_published: Boolean(row.is_published)
  };
}

// READ (все статьи или фильтр по публикации, новые сверху)
function getArticles({ publishedOnly = false } = {}) {
  const sql = publishedOnly
    ? "SELECT * FROM articles WHERE is_published = 1 ORDER BY published_at DESC, id DESC"
    : "SELECT * FROM articles ORDER BY published_at DESC, id DESC";

  return db.prepare(sql).all().map(formatArticle);
}

// READ (одна статья по id)
function getArticleById(id) {
  const row = db.prepare("SELECT * FROM articles WHERE id = ?").get(id);
  return formatArticle(row);
}

// CREATE (published_at ставится в SQL через datetime('now'))
function createArticle({ title, content, is_published }) {
  const publishedFlag = is_published ? 1 : 0;
  const stmt = db.prepare(`
    INSERT INTO articles (title, content, is_published, published_at)
    VALUES (?, ?, ?, CASE WHEN ? = 1 THEN datetime('now') ELSE NULL END)
  `);

  const info = stmt.run(title, content, publishedFlag, publishedFlag);
  return getArticleById(info.lastInsertRowid);
}

// UPDATE (при первой публикации ставим datetime('now'), при правках сохраняем, при снятии — NULL)
function updateArticle(id, { title, content, is_published }) {
  const publishedFlag = is_published ? 1 : 0;
  const stmt = db.prepare(`
    UPDATE articles
    SET title = ?,
        content = ?,
        is_published = ?,
        published_at = CASE
          WHEN ? = 0 THEN NULL
          WHEN published_at IS NULL THEN datetime('now')
          ELSE published_at
        END
    WHERE id = ?
  `);

  const info = stmt.run(title, content, publishedFlag, publishedFlag, id);
  if (info.changes === 0) return null;

  return getArticleById(id);
}

// DELETE
function deleteArticle(id) {
  const info = db.prepare("DELETE FROM articles WHERE id = ?").run(id);
  return info.changes > 0;
}

module.exports = {
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle
};