import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { BookOpen, ExternalLink } from "lucide-react";

import { PageHeader } from "@/components/account/PageHeader";
import { guidesQuery, guideFileUrl, type Guide } from "@/lib/dashboard-content";
import { Button } from "@/components/ui/button";



export function GuidesPanel() {
  const { data = [], isLoading } = useQuery(guidesQuery);
  return (
    <div>
      <PageHeader title="Guides" subtitle="Step-by-step guides for members." />
      <div className="p-4 sm:p-6 md:p-8">
        {!isLoading && data.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <BookOpen className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-3 text-sm text-muted-foreground">Guides are coming soon.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {data.map((g) => (
              <div key={g.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <h3 className="font-semibold">{g.title}</h3>
                </div>
                {g.description && (
                  <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{g.description}</p>
                )}
                {g.storage_path ? <GuideFileButton guide={g} /> : g.url && (
                  <a href={g.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
                    Open guide <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GuideFileButton({ guide }: { guide: Guide }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function open() {
    if (!guide.storage_path || busy) return;
    const tab = window.open("about:blank", "_blank");
    if (tab) tab.opener = null;
    setBusy(true); setError(null);
    try {
      const url = await guideFileUrl(guide.storage_path);
      if (tab) tab.location.href = url;
      else window.location.assign(url);
    } catch (e) {
      tab?.close();
      setError(e instanceof Error ? e.message : "Could not open guide.");
    } finally { setBusy(false); }
  }
  return <div className="mt-4">
    <Button onClick={open} disabled={busy}>{busy ? "Opening…" : "Open guide"}<ExternalLink /></Button>
    {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
  </div>;
}
