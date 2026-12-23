// Kunci dibaca dari environment variable GEMINI_API_KEY, jangan ditulis di file.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Pakai POST." });
  const data = req.body?.data;
  if (!Array.isArray(data) || !data.length || data.length > 12 || data.some(x => typeof x !== "string" || x.length > 300))
    return res.status(400).json({ error: "Data hasil hitungan tidak valid." });
  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.GEMINI_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
        messages: [{ role: "user", content: `Kamu dosen statistika. Berikut hasil hitungan mahasiswa (angkanya sudah benar, jangan diubah):
${data.join("\n")}
Balas HANYA JSON: {"rangkuman":"rangkuman seluruh hasil beserta artinya","soal":[{"kasus":"cerita studi kasus konteks Indonesia","pertanyaan":"...","pembahasan":"langkah dan jawaban"}]}.
Buat satu soal untuk tiap distribusi yang muncul (maksimal 5), memakai parameter yang sama sehingga jawabannya cocok dengan hasil di atas. Bahasa Indonesia, teks biasa tanpa markdown.` }],
      }),
    });
    const j = await r.json();
    if (!r.ok) {
      console.error(j);
      return res.status(502).json({ error: `Gemini menolak (${r.status}). Cek API key, kuota, dan nama model.` });
    }
    // ambil bagian JSON saja, buang pagar ``` kalau ada
    const text = j.choices[0].message.content;
    res.status(200).json(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: "AI gagal menjawab. Coba lagi." });
  }
}