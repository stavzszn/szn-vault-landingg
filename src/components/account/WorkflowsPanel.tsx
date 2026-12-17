import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/account/PageHeader";
import { workflowsQuery, workflowDownloadUrl, type Workflow } from "@/lib/dashboard-content";
import { Check, Copy, Download, MoveHorizontal } from "lucide-react";
import editBefore from "@/assets/wf-edit-outfit-before.png";
import editAfter from "@/assets/wf-edit-outfit-after.png";
import genjutsuClip from "@/assets/content-archive/clip-02.mp4.asset.json";
import faceBefore from "@/assets/wf-face-before.png";
import faceAfter from "@/assets/wf-face-after.png";
import carouselBefore from "@/assets/wf-carousel-before.png";
import carouselAfter from "@/assets/wf-carousel-after.png";
import motionClip from "@/assets/content-archive/clip-03.mp4.asset.json";
import i2vClip from "@/assets/wf-image-to-video-result.mp4.asset.json";
import datasetGrid from "@/assets/wf-dataset-grid.png.asset.json";
import gallery1 from "@/assets/gallery-1.png";
import gallery2 from "@/assets/gallery-2.png";
import gallery3 from "@/assets/gallery-3.png";
import { DeferredImage, DeferredVideo } from "@/components/DeferredMedia";

type Cover =
  | { kind: "image"; src: string }
  | { kind: "video"; src: string }
  | { kind: "compare"; before: string; after: string };

const fallbacks = [gallery1, gallery2, gallery3];

function coverFor(w: Workflow, i: number): Cover {
  const t = `${w.name} ${w.tag}`.toLowerCase();
  if (t.includes("face")) return { kind: "compare", before: faceBefore, after: faceAfter };
  if (t.includes("edit")) return { kind: "compare", before: editBefore, after: editAfter };
  if (t.includes("carousel") || t.includes("pose")) return { kind: "compare", before: carouselBefore, after: carouselAfter };
  if (t.includes("genjutsu")) return { kind: "video", src: genjutsuClip.url };
  if (t.includes("motion")) return { kind: "video", src: motionClip.url };
  if (t.includes("video")) return { kind: "video", src: i2vClip.url };
  if (t.includes("dataset")) return { kind: "image", src: datasetGrid.url };
  return { kind: "image", src: fallbacks[i % fallbacks.length]! };
}

function Compare({ before, after, name }: { before: string; after: string; name: string }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="absolute inset-0">
      <DeferredImage src={after} alt={`${name} after`} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
      <DeferredImage
        src={before}
        alt={`${name} before`}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      />
      <div className="pointer-events-none absolute inset-y-0 w-px bg-foreground/80" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 left-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-foreground text-background shadow-lg">
          <MoveHorizontal className="h-4 w-4" />
        </span>
      </div>
      <span className="absolute top-3 left-3 rounded-md bg-background/70 px-2 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm">Before</span>
      <span className="absolute top-3 right-3 rounded-md bg-background/70 px-2 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm">After</span>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Compare before and after for ${name}`}
        className="absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

function CoverMedia({ cover, name }: { cover: Cover; name: string }) {
  if (cover.kind === "compare") return <Compare before={cover.before} after={cover.after} name={name} />;
  if (cover.kind === "video")
    return <DeferredVideo src={cover.src} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />;
  return <DeferredImage src={cover.src} alt={name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />;
}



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
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-foreground/30 bg-background/40 px-4 py-2 text-sm font-semibold backdrop-blur-sm transition-colors hover:bg-foreground hover:text-background"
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
        setTimeout(() => URL.revokeObjectURL(url), 1000);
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
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition-transform hover:scale-105 disabled:opacity-50"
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
      <PageHeader title="Workflows" />
      <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6 md:p-8 xl:grid-cols-3 2xl:grid-cols-4">
        {workflows.map((w: Workflow, i: number) => {
          const cover = coverFor(w, i);
          return (
            <article
              key={w.id}
              className="group relative aspect-[4/5] overflow-hidden rounded-3xl border border-border bg-card shadow-[0_20px_50px_-25px_rgba(0,0,0,0.9)] transition-colors hover:border-foreground/40"
            >
              <CoverMedia cover={cover} name={w.name} />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-background via-background/70 to-transparent" />
              {cover.kind !== "compare" && (
                <span className="absolute top-3 left-3 rounded-md bg-background/70 px-2 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm">
                  {w.tag}
                </span>
              )}
              <span className="pointer-events-none absolute right-4 bottom-[7.5rem] text-6xl font-extrabold leading-none text-foreground/10">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="absolute inset-x-0 bottom-0 z-20 p-5">
                <h2 className="text-xl font-extrabold tracking-tight">{w.name}</h2>
                <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
                  {w.tag}{w.gb_size ? ` · ${w.gb_size}` : ""}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <DownloadButton workflow={w} />
                  {w.install_script && <CopyScriptButton script={w.install_script} />}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
