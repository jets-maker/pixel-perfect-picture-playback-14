import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const knowledgePath = new URL("./data/pengetahuan-lokal.json", import.meta.url);
const stopWords = new Set([
  "apa",
  "apakah",
  "bagaimana",
  "jelaskan",
  "jelaskanlah",
  "materi",
  "tentang",
  "pada",
  "dalam",
  "dari",
  "untuk",
  "dengan",
  "yang",
  "dan",
  "atau",
  "ini",
  "itu",
  "ke",
  "di",
  "cara",
  "saya",
  "kami",
  "anda",
  "modul",
  "lesson",
  "bab",
  "tolong",
  "bisa",
  "kah",
  "nya",
  "sebuah",
  "suatu",
  "adalah",
  "merupakan",
]);

function tokenize(text) {
  return (
    text
      .toLocaleLowerCase("id-ID")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .match(/[a-z0-9]+/g)
      ?.filter((term) => term.length > 1 && !stopWords.has(term)) ?? []
  );
}

function requestedModuleId(question) {
  const match = question.match(/\b(?:modul|module)\s*(?:ke\s*)?(\d{1,2})\b/i);
  if (!match) return null;
  return `mod-${match[1].padStart(2, "0")}`;
}

export async function loadKnowledgeBase() {
  const raw = await readFile(fileURLToPath(knowledgePath), "utf8");
  const data = JSON.parse(raw);
  if (!Array.isArray(data.documents)) {
    throw new Error("Basis pengetahuan harus memiliki array documents.");
  }
  return data.documents;
}

/** Return the top matching lesson passages, or an empty array when nothing matches. */
export async function ambilPotonganRelevan(question, limit = 3) {
  const documents = await loadKnowledgeBase();
  const queryTerms = [...new Set(tokenize(question))];
  if (queryTerms.length === 0) return [];

  const requestedModule = requestedModuleId(question);
  const ranked = documents.map((document) => {
    const searchable = `${document.moduleId} ${document.moduleTitle} ${document.title} ${document.content}`;
    const terms = tokenize(searchable);
    const counts = new Map();
    for (const term of terms) counts.set(term, (counts.get(term) ?? 0) + 1);

    let score = queryTerms.reduce((total, term) => total + Math.min(counts.get(term) ?? 0, 3), 0);
    if (requestedModule && document.moduleId === requestedModule) score += 2;
    return { document, score };
  });

  return ranked
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.document.id.localeCompare(b.document.id))
    .slice(0, Math.max(1, limit))
    .map(({ document, score }) => ({ ...document, score }));
}
