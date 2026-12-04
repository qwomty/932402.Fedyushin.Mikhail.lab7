const express = require("express");
const articlesDb = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Некорректный формат JSON" });
  }
  next(err);
});

app.get("/api/articles", (req, res) => {
  const publishedOnly = req.query.published === "true";
  const articles = articlesDb.getArticles({ publishedOnly });
  res.json(articles);
});

app.get("/api/articles/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Некорректный id" });
  }

  const article = articlesDb.getArticleById(id);
  if (!article) {
    return res.status(404).json({ error: "Статья не найдена" });
  }

  res.json(article);
});

app.post("/api/articles", (req, res) => {
  const { title = "", content = "", is_published = false } = req.body || {};
  const cleanTitle = String(title).trim();
  const isPublished = Boolean(is_published);

  if (isPublished && cleanTitle === "") {
    return res
      .status(400)
      .json({ error: "Нельзя опубликовать статью без заголовка (title)" });
  }

  const created = articlesDb.createArticle({
    title: cleanTitle,
    content: String(content),
    is_published: isPublished
  });

  res.status(201).json(created);
});

app.put("/api/articles/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Некорректный id" });
  }

  const existing = articlesDb.getArticleById(id);
  if (!existing) {
    return res.status(404).json({ error: "Статья не найдена" });
  }

  const body = req.body || {};
  const title = body.title !== undefined ? String(body.title).trim() : existing.title;
  const content = body.content !== undefined ? String(body.content) : existing.content;
  const isPublished =
    body.is_published !== undefined ? Boolean(body.is_published) : existing.is_published;

  if (isPublished && title === "") {
    return res
      .status(400)
      .json({ error: "Нельзя опубликовать статью без заголовка (title)" });
  }

  const updated = articlesDb.updateArticle(id, {
    title,
    content,
    is_published: isPublished
  });

  res.json(updated);
});

app.delete("/api/articles/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Некорректный id" });
  }

  const deleted = articlesDb.deleteArticle(id);
  if (!deleted) {
    return res.status(404).json({ error: "Статья не найдена" });
  }

  res.json({ message: "Статья удалена", id });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
