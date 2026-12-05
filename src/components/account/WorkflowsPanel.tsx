import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/account/PageHeader";
import { workflowsQuery, workflowDownloadUrl, type Workflow } from "@/lib/dashboard-content";
import { Check, Copy, Download } from "lucide-react";



function CopyScriptButton({ script }: { script: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(script);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = script;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={copy}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 py-2 text-sm transition-colors hover:border-primary/60 hover:text-primary"
    >
      {copied ? (
        <Check className="h-4 w-4 text-primary" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
      {copied ? "Copied" : "Copy script"}
    </button>
  );
}

function DownloadButton({ workflow }: { workflow: Workflow }) {
  const [busy, setBusy] = useState(false);

  async function download() {
    if (workflow.storage_path) {
      setBusy(true);
      try {
        const url = await workflowDownloadUrl(workflow.storage_path);
        const a = document.createElement("a");
        a.href = url;
        a.download = workflow.storage_path.split("/").pop() ?? "workflow.json";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch {
        alert("This file could not be downloaded. Please try again.");
      }
      setBusy(false);
      return;
    }
    if (workflow.download_url) window.open(workflow.download_url, "_blank");
  }

  if (!workflow.storage_path && !workflow.download_url) return null;

  return (
    <button
      onClick={download}
      disabled={busy}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 py-2 text-sm transition-colors hover:border-primary/60 hover:text-primary disabled:opacity-50"
    >
      <Download className="h-4 w-4" />
      {busy ? "Preparing…" : "Download"}
    </button>
  );
}

export function WorkflowsPanel() {
  const { data: workflows = [] } = useQuery(workflowsQuery);

  return (
    <div>
      <PageHeader
        title="Workflows"
        subtitle="Drop these JSON graphs straight into ComfyUI."
      />
      <div className="grid gap-4 p-4 sm:p-6 md:grid-cols-2 md:p-8 xl:grid-cols-3">
        {workflows.map((w: Workflow) => (
          <div
            key={w.id}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-border px-2.5 py-1 text-[11px] uppercase tracking-widest text-muted-foreground">
                {w.tag}
              </span>
              <span className="text-xs text-muted-foreground">
                {w.gb_size ?? ""}
              </span>
            </div>
            <h2 className="mt-4 text-lg font-semibold">{w.name}</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              <DownloadButton workflow={w} />
              {w.install_script && <CopyScriptButton script={w.install_script} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
