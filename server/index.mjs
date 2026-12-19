import express from "express";
import Groq, { APIConnectionError } from "groq-sdk";
import { ambilPotonganRelevan } from "./rag.mjs";

const host = "127.0.0.1";
const port = Number(process.env.PORT ?? 3001);
const systemPrompt =
  "Kamu adalah AI Learning Assistant pada platform Learn-to-Earn berbasis blockchain. Bantu mahasiswa memahami materi pembelajaran, kuis, sistem reward, dan konsep blockchain. Jawab dalam bahasa Indonesia dengan jelas dan singkat. Jangan mengarang status transaksi atau reward blockchain. Jika informasi tidak tersedia, katakan dengan jujur bahwa informasi tersebut belum tersedia.";

if (!process.env.GROQ_API_KEY) {
  console.error(
    "GROQ_API_KEY belum diatur. Isi server/.env menggunakan server/.env.example sebagai panduan.",
  );
  process.exit(1);
}

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const app = express();

app.use(express.json({ limit: "20kb" }));

app.post("/api/tanya", async (req, res) => {
  const { pertanyaan } = req.body ?? {};

  if (typeof pertanyaan !== "string" || pertanyaan.trim().length === 0) {
    return res.status(400).json({ error: "Pertanyaan wajib diisi." });
  }

  if (pertanyaan.length > 500) {
    return res.status(400).json({ error: "Pertanyaan maksimal 500 karakter." });
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      temperature: 0.3,
      max_completion_tokens: 1024,
      reasoning_effort: "low",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: pertanyaan.trim() },
      ],
    });

    return res.json({ jawaban: completion.choices[0]?.message?.content ?? "" });
  } catch (error) {
    const status = error?.status ?? error?.statusCode;
    console.error("Permintaan Groq gagal:", error?.message ?? "Kesalahan tidak diketahui");

    if (status === 401 || status === 403) {
      return res
        .status(502)
        .json({ error: "Autentikasi layanan AI gagal. Periksa konfigurasi API key di server." });
    }
    if (status === 429) {
      return res
        .status(429)
        .json({ error: "Layanan AI sedang mencapai batas permintaan. Coba lagi sebentar." });
    }
    if (error instanceof APIConnectionError || error?.cause?.code) {
      return res
        .status(503)
        .json({ error: "Tidak dapat terhubung ke layanan AI. Coba lagi nanti." });
    }

    return res.status(502).json({ error: "Layanan AI sedang bermasalah. Coba lagi nanti." });
  }
});

app.post("/api/tanya-rag", async (req, res) => {
  const { pertanyaan } = req.body ?? {};

  if (typeof pertanyaan !== "string" || pertanyaan.trim().length === 0) {
    return res.status(400).json({ error: "Pertanyaan wajib diisi." });
  }

  if (pertanyaan.length > 500) {
    return res.status(400).json({ error: "Pertanyaan maksimal 500 karakter." });
  }

  let passages;
  try {
    passages = await ambilPotonganRelevan(pertanyaan.trim(), 3);
  } catch (error) {
    console.error(
      "Pencarian basis pengetahuan gagal:",
      error?.message ?? "Kesalahan tidak diketahui",
    );
    return res.status(500).json({ error: "Basis pengetahuan tidak dapat dibaca." });
  }

  if (passages.length === 0) {
    return res.json({
      materiDitemukan: false,
      jawaban: "Materi yang relevan belum tersedia dalam basis pengetahuan lokal.",
      sumber: [],
    });
  }

  const konteks = passages
    .map(
      ({ id, moduleId, moduleTitle, title, content }) =>
        `[Sumber: ${id} | Modul: ${moduleId} - ${moduleTitle} | Materi: ${title}]\n${content}`,
    )
    .join("\n\n");

  try {
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      temperature: 0.3,
      max_completion_tokens: 1024,
      reasoning_effort: "low",
      messages: [
        {
          role: "system",
          content:
            "Kamu adalah AI Learning Assistant untuk Learn-to-Earn. Jawab dengan bahasa Indonesia yang alami, ramah, dan mudah dipahami mahasiswa. Gunakan kalimat dan paragraf singkat. Jawab hanya berdasarkan konteks materi yang diberikan; jangan menambahkan fakta, sumber, atau status transaksi/reward yang tidak ada di konteks. Jika konteks tidak cukup, katakan dengan jujur bahwa informasi tersebut belum tersedia dalam materi. Hindari Markdown berlebihan: jangan gunakan judul atau dekorasi, pakai daftar singkat hanya bila membantu, dan jangan menulis tanda ** untuk penekanan.",
        },
        {
          role: "user",
          content: `Pertanyaan: ${pertanyaan.trim()}\n\nKonteks materi lokal:\n${konteks}`,
        },
      ],
    });

    return res.json({
      materiDitemukan: true,
      jawaban: completion.choices[0]?.message?.content ?? "",
      sumber: passages.map(({ id, moduleId, moduleTitle, title }) => ({
        id,
        judul: title,
        moduleId,
        moduleTitle,
      })),
    });
  } catch (error) {
    const status = error?.status ?? error?.statusCode;
    console.error("Permintaan Groq RAG gagal:", error?.message ?? "Kesalahan tidak diketahui");

    if (status === 401 || status === 403) {
      return res
        .status(502)
        .json({ error: "Autentikasi layanan AI gagal. Periksa konfigurasi API key di server." });
    }
    if (status === 429) {
      return res
        .status(429)
        .json({ error: "Layanan AI sedang mencapai batas permintaan. Coba lagi sebentar." });
    }
    if (error instanceof APIConnectionError || error?.cause?.code) {
      return res
        .status(503)
        .json({ error: "Tidak dapat terhubung ke layanan AI. Coba lagi nanti." });
    }
    return res.status(502).json({ error: "Layanan AI sedang bermasalah. Coba lagi nanti." });
  }
});

app.use((error, _req, res, _next) => {
  if (error?.type === "entity.too.large") {
    return res.status(413).json({ error: "Ukuran JSON maksimal 20 KB." });
  }
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "Format JSON tidak valid." });
  }
  return res.status(500).json({ error: "Terjadi kesalahan pada server." });
});

app.listen(port, host, () => {
  console.log(`Server AI jalan di http://${host}:${port}`);
});
