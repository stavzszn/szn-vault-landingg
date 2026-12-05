import { useQuery } from "@tanstack/react-query";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { promptsQuery } from "@/lib/dashboard-content";
import { PageHeader } from "@/components/account/PageHeader";
import { Check, Copy, Search } from "lucide-react";



export function PromptLibraryPanel() {
  const { data: prompts = [] } = useQuery(promptsQuery);
  const [q, setQ] = useState("");
  const [showNsfw, setShowNsfw] = useState(false);
  const [ethnicity, setEthnicity] = useState<string>("all");

  const present = Array.from(
    new Set(prompts.map((p) => p.ethnicity || "basic")),
  ).sort();

  const filtered = prompts.filter((p) => {
    if (!showNsfw && p.nsfw) return false;
    if (ethnicity !== "all" && (p.ethnicity || "basic") !== ethnicity)
      return false;
    const needle = q.toLowerCase();
    return (
      p.text.toLowerCase().includes(needle) ||
      p.category.toLowerCase().includes(needle)
    );
  });

  return (
    <div>
      <PageHeader
        title="Prompt Library"
        subtitle="Tested prompts you can copy and adapt."
      />
      <div className="p-4 sm:p-6 md:p-8">
        <div className="mb-6 flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2.5">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search prompts"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setEthnicity("all")}
            className={`rounded-full border px-3 py-1.5 text-xs capitalize transition-colors ${
              ethnicity === "all"
                ? "border-primary bg-primary/15 text-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            All types
          </button>
          {present.map((e) => (
            <button
              key={e}
              onClick={() => setEthnicity(e)}
              className={`rounded-full border px-3 py-1.5 text-xs capitalize transition-colors ${
                ethnicity === e
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {e}
            </button>
          ))}
          <button
            onClick={() => setShowNsfw((v) => !v)}
            className={`ml-auto inline-flex min-h-9 items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors ${
              showNsfw
                ? "border-primary bg-primary/15 text-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {showNsfw ? "NSFW shown" : "NSFW hidden"}
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="hidden grid-cols-[285px_1fr] border-b border-border text-sm font-semibold text-muted-foreground sm:grid">
            <div className="border-r border-border px-5 py-3">Photo</div>
            <div className="px-5 py-3">Prompt</div>
          </div>
          {filtered.map((p, i) => (
            <div
              key={p.id}
              className="grid gap-4 border-b border-border p-4 last:border-b-0 sm:grid-cols-[285px_1fr] sm:gap-0 sm:p-0"
            >
              <div className="flex items-center justify-center sm:border-r sm:border-border sm:p-4">
                {p.image_src ? (
                  <img
                    src={p.image_src}
                    alt={p.category}
                    loading="lazy"
                    className="mx-auto aspect-[3/4] w-full max-w-[253px] rounded-xl object-cover"
                  />
                ) : (
                  <div className="mx-auto flex aspect-[3/4] w-full max-w-[253px] items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">
                    No photo yet
                  </div>
                )}
              </div>
              <div className="flex flex-col sm:p-4">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
                    Prompt {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
                    {p.category}
                  </span>
                  <span className="rounded-full border border-border px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                    {p.ethnicity || "basic"}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      p.nsfw
                        ? "bg-primary/15 text-primary"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {p.nsfw ? "NSFW" : "SFW"}
                  </span>
                </div>
                <PromptBox text={p.text} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Prompt text shown clamped to a few lines, with an Expand control to reveal the rest. */
function PromptBox({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);

  const measure = () => {
    const el = ref.current;
    if (!el) return;
    setClamped(el.scrollHeight > el.clientHeight + 1);
  };

  useLayoutEffect(() => {
    if (open) return;
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, text]);

  useEffect(() => {
    if (open) return;
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div className="relative flex flex-1 items-center rounded-xl border border-border bg-background p-4 pr-36">
      <p
        ref={ref}
        className={`w-full text-sm leading-relaxed text-foreground ${
          open ? "" : "line-clamp-3"
        }`}
      >
        {text}
      </p>
      <div className="absolute right-3 top-3 flex items-center gap-1.5">
        {clamped && (
          <button
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {open ? "Collapse" : "Expand"}
          </button>
        )}
        <button
          onClick={async () => {
            try {
              await navigator.clipboard?.writeText(text);
            } catch {
              /* ignore */
            }
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          }}
          aria-label={copied ? "Copied" : "Copy prompt"}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-all duration-300 ${
            copied
              ? "scale-110 border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/50"
              : "border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}
