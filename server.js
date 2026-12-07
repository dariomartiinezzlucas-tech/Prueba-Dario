require("dotenv").config();
const express = require("express");
const Parser = require("rss-parser");
const path = require("path");

const app = express();
const parser = new Parser({ timeout: 12000 });
const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "cambia-este-token";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const FEEDS = [
  { name: "RTVE", url: "https://www.rtve.es/api/noticias.rss" },
  { name: " elDiario.es", url: "https://www.eldiario.es/rss/" },
  { name: "Europa Press", url: "https://www.europapress.es/rss/rss.aspx" },
  { name: "La Moncloa", url: "https://www.lamoncloa.gob.es/Paginas/ rss.aspx" }
];

let articles = [];
let lastUpdated = null;
let featuredByDate = {};

function categoryFor(item) {
  const s = `${item.title || ""} ${item.contentSnippet || ""}`.toLowerCase();
  if (/congreso|senado|diputad|gobierno|moncloa|president|ministro|eleccion|partido|pp|psoe|vox|sumar/.test(s)) return "España";
  if (/ue |unión europea|bruselas|ucrania|trump|internacional|otan/.test(s)) return "Internacional";
  if (/ibex|econom|inflaci|empleo|banco|presupuesto|mercado/.test(s)) return "Economía";
  if (/sanidad|educación|vivienda|sociedad|igualdad|justicia/.test(s)) return "Sociedad";
  return "Actualidad";
}

async function refreshNews() {
  const results = await Promise.allSettled(FEEDS.map(async feed => {
    const parsed = await parser.parseURL(feed.url);
    return (parsed.items || []).map(item => ({
      id: item.guid || item.link || `${feed.name}-${item.title}`,
      title: item.title || "Noticia sin título",
      summary: (item.contentSnippet || item.summary || item.content || "").replace(/<[^>]*>/g, "").slice(0, 260),
      url: item.link || "#",
      source: feed.name.trim(),
      published: item.isoDate || item.pubDate || new Date().toISOString(),
      category: categoryFor(item)
    }));
  }));
  const fresh = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
  if (fresh.length) {
    const unique = new Map();
    [...fresh, ...articles].forEach(a => { if (!unique.has(a.url)) unique.set(a.url, a); });
    articles = [...unique.values()].sort((a,b) => new Date(b.published) - new Date(a.published)).slice(0, 250);
    lastUpdated = new Date().toISOString();
  }
  return articles.length;
}

app.get("/api/news", (req, res) => {
  const date = req.query.date;
  let list = articles;
  if (date) list = list.filter(a => {
    const d = new Date(a.published);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0,10) === date;
  });
  res.json({ articles: list, lastUpdated, featured: featuredByDate[date || new Date().toISOString().slice(0,10)] || [] });
});

app.get("/api/status", (_req, res) => res.json({ lastUpdated, count: articles.length }));
app.post("/api/refresh", async (req, res) => {
  if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) return res.status(401).json({ error: "No autorizado" });
  try { const count = await refreshNews(); res.json({ ok: true, count, lastUpdated }); }
  catch { res.status(502).json({ error: "No se pudieron actualizar las fuentes RSS" }); }
});
app.post("/api/featured", (req, res) => {
  if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) return res.status(401).json({ error: "No autorizado" });
  const { date, ids } = req.body || {};
  if (!date || !Array.isArray(ids)) return res.status(400).json({ error: "Indica fecha e ids" });
  featuredByDate[date] = ids.filter(id => articles.some(a => a.id === id)).slice(0, 5);
  res.json({ ok: true });
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
refreshNews().catch(err => console.error("RSS inicial:", err.message));
setInterval(() => refreshNews().catch(err => console.error("RSS:", err.message)), 30 * 60 * 1000);
app.listen(PORT, () => console.log(`Punto Político disponible en http://localhost:${PORT}`));
