// Server untuk dijalankan di PC sendiri (di Vercel file ini tidak dipakai)
import http from "http";
import { readFile } from "fs/promises";
import ai from "./api/ai.js";

const tipe = { html: "text/html", css: "text/css", js: "text/javascript" };
const daftar = ["index.html", "style.css", "rumus.js", "script.js"];

http.createServer(async (req, res) => {
  if (req.url === "/api/ai") {
    let isi = "";
    for await (const potong of req) {
      isi += potong;
      if (isi.length > 10000) return res.writeHead(413).end();
    }
    try { req.body = JSON.parse(isi); } catch { req.body = {}; }
    res.status = c => { res.statusCode = c; return res; };
    res.json = j => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(j)); };
    return ai(req, res);
  }
  const nama = req.url.split("?")[0].slice(1) || "index.html";
  if (!daftar.includes(nama)) return res.writeHead(404).end("Tidak ada");
  res.writeHead(200, { "content-type": tipe[nama.split(".").pop()] + "; charset=utf-8" });
  res.end(await readFile(new URL("./public/" + nama, import.meta.url)));
}).listen(3000, () => console.log("Buka http://localhost:3000"));
