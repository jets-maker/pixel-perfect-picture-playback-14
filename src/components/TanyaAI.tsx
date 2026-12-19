import { useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, Bot, BookOpen, LoaderCircle, Send, UserRound } from "lucide-react";
import { Button, Card, Textarea } from "@/components/ui-kit";

type Source = { id?: string; judul: string; moduleId: string; moduleTitle: string };
type Message = { role: "user" | "assistant"; content: string; sources?: Source[] };
const suggestions = [
  "Apa itu blockchain dan bagaimana cara kerjanya?",
  "Bagaimana cara mendapatkan token reward?",
  "Apa fungsi smart contract dalam pembelajaran?",
];

function inlineMarkdown(text: string): ReactNode[] {
  return text
    .split(/(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|_[^_]+_)/g)
    .filter(Boolean)
    .map((part, index) => {
      if (
        (part.startsWith("**") && part.endsWith("**")) ||
        (part.startsWith("__") && part.endsWith("__"))
      )
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      if (
        (part.startsWith("*") && part.endsWith("*")) ||
        (part.startsWith("_") && part.endsWith("_"))
      )
        return <em key={index}>{part.slice(1, -1)}</em>;
      if (part.startsWith("`") && part.endsWith("`"))
        return (
          <code key={index} className="rounded bg-background/80 px-1 py-0.5 font-mono text-xs">
            {part.slice(1, -1)}
          </code>
        );
      return part;
    });
}

function SafeMarkdown({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let ordered = false;
  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(
        <p key={`p-${blocks.length}`} className="leading-relaxed">
          {inlineMarkdown(paragraph.join(" "))}
        </p>,
      );
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      const Tag = ordered ? "ol" : "ul";
      blocks.push(
        <Tag
          key={`l-${blocks.length}`}
          className={`${ordered ? "list-decimal" : "list-disc"} space-y-1 pl-5`}
        >
          {list.map((item, index) => (
            <li key={index}>{inlineMarkdown(item)}</li>
          ))}
        </Tag>,
      );
      list = [];
    }
  };
  for (const rawLine of lines) {
    const line = rawLine.trim();
    const item = line.match(/^(?:[-*+]\s+|\d+[.)]\s+)(.*)$/);
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }
    if (item) {
      flushParagraph();
      const isOrdered = /^\d/.test(line);
      if (list.length && isOrdered !== ordered) flushList();
      ordered = isOrdered;
      list.push(item[1]);
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  return <div className="space-y-2">{blocks}</div>;
}

export function TanyaAI() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendQuestion(suggested?: string) {
    const pertanyaan = (suggested ?? question).trim();
    if (!pertanyaan || loading) return;
    setQuestion("");
    setError("");
    setMessages((current) => [...current, { role: "user", content: pertanyaan }]);
    setLoading(true);
    try {
      const response = await fetch("/api/tanya-rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pertanyaan }),
      });
      const result = (await response.json()) as {
        jawaban?: unknown;
        error?: string;
        sumber?: Source[];
      };
      if (!response.ok)
        throw new Error(result.error || "Pertanyaan belum dapat dijawab. Coba lagi.");
      if (typeof result.jawaban !== "string")
        throw new Error("Respons AI tidak memiliki jawaban yang valid.");
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: result.jawaban as string,
          sources: Array.isArray(result.sumber) ? result.sumber : [],
        },
      ]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Tidak dapat terhubung ke layanan AI. Coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-0">
      <div className="flex flex-wrap items-center gap-4 border-b p-5 sm:p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Bot className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold">AI Learning Assistant</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Teman belajar untuk memahami materi Learn-to-Earn dari seluruh modul.
          </p>
        </div>
      </div>
      <div className="p-4 sm:p-6">
        <div
          className="min-h-64 max-h-[min(58vh,36rem)] space-y-5 overflow-y-auto rounded-xl border bg-background/50 p-4 sm:p-5"
          aria-live="polite"
          aria-label="Percakapan dengan AI"
        >
          {messages.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Bot className="h-6 w-6" />
              </div>
              <p className="font-semibold">Mulai percakapan belajar</p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Tanyakan konsep, materi, atau reward. Jawaban akan merujuk ke materi yang tersedia.
              </p>
              <div className="mt-5 flex w-full max-w-xl flex-wrap justify-center gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void sendQuestion(suggestion)}
                    className="rounded-full border bg-card px-3 py-2 text-left text-xs transition-colors hover:border-primary/50 hover:bg-primary/5 sm:text-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role === "assistant" && (
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Bot className="h-4 w-4" />
                </span>
              )}
              <div
                className={`max-w-[90%] space-y-3 rounded-2xl px-4 py-3 text-sm sm:max-w-[82%] ${message.role === "user" ? "rounded-tr-sm bg-primary text-primary-foreground" : "rounded-tl-sm bg-muted text-foreground"}`}
              >
                {message.role === "assistant" ? (
                  <SafeMarkdown content={message.content} />
                ) : (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                )}
                {message.role === "assistant" && message.sources && message.sources.length > 0 && (
                  <div className="border-t border-border/70 pt-3">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                      <BookOpen className="h-3.5 w-3.5" />
                      Sumber materi
                    </p>
                    <ul className="space-y-1.5">
                      {message.sources.map((source, sourceIndex) => (
                        <li
                          key={source.id ?? `${source.moduleId}-${sourceIndex}`}
                          className="text-xs"
                        >
                          <span className="font-medium">{source.judul}</span>
                          <span className="text-muted-foreground"> · {source.moduleTitle}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              {message.role === "user" && (
                <UserRound
                  className="mt-2 h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
              <LoaderCircle className="h-4 w-4 animate-spin" /> AI sedang menyiapkan jawaban…
            </div>
          )}
        </div>
        {error && (
          <p className="mt-3 flex items-start gap-2 text-sm text-destructive" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}
        <form
          onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            void sendQuestion();
          }}
          className="mt-5 space-y-2"
        >
          <label htmlFor="tanya-ai-question" className="text-sm font-medium">
            Pertanyaan
          </label>
          <Textarea
            id="tanya-ai-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Contoh: Bagaimana cara mendapatkan reward?"
            rows={3}
            maxLength={500}
            disabled={loading}
            required
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">Maksimal 500 karakter</span>
            <Button type="submit" size="sm" disabled={loading || !question.trim()}>
              {loading ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {loading ? "Mengirim…" : "Kirim"}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}
