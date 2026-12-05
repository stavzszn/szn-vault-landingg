import { useQuery } from "@tanstack/react-query";
import { useLayoutEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import { modulesWithVideoQuery, youtubeEmbedUrl } from "@/lib/dashboard-content";

export function CoursePanel() {
  const { data: modules = [] } = useQuery(modulesWithVideoQuery);
  const [current, setCurrent] = useState(0);
  const active = modules[current];
  const next = modules[current + 1];
  const embed = youtubeEmbedUrl(active?.video_url);

  const listRef = useRef<HTMLUListElement>(null);
  const [pill, setPill] = useState<{ top: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const update = () => {
      const el = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
      setPill(el ? { top: el.offsetTop, height: el.offsetHeight } : null);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [current, modules.length]);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card lg:flex-row">
      <div className="order-2 max-h-80 w-full shrink-0 overflow-y-auto border-t border-border lg:order-none lg:max-h-none lg:w-[340px] lg:border-r lg:border-t-0">
        <p className="px-4 py-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground md:px-5 md:py-5">
          Modules
        </p>
        <ul ref={listRef} className="relative">
          {pill && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-2 right-2 z-0 rounded-xl border border-foreground/25 bg-sidebar-accent transition-all duration-300 ease-out"
              style={{ top: pill.top, height: pill.height }}
            >
              <span className="absolute -left-[5px] top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-foreground" />
            </span>
          )}
          {modules.map((m, i) => (
            <li key={m.id}>
              <button
                onClick={() => setCurrent(i)}
                data-active={i === current}
                className={`relative z-10 flex min-h-14 w-full items-center gap-3 border-b border-border px-4 py-3 text-left transition-colors md:gap-4 md:px-5 md:py-4 ${
                  i === current
                    ? ""
                    : "hover:bg-sidebar-accent"
                }`}
              >
                <span
                  className={`w-6 text-xs font-semibold ${
                    i === current ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {m.number}
                </span>
                <span className="flex-1 truncate text-sm font-semibold">
                  {m.title}
                </span>
                <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  {m.duration}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="order-1 flex-1 lg:order-none">
        <div className="p-4 sm:p-6">
          {embed ? (
            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border bg-card">
              <iframe
                key={embed}
                src={embed}
                title={active?.title ?? "Lesson video"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : (
          <div className="flex aspect-video min-h-56 w-full flex-col items-center justify-center rounded-2xl border border-border bg-card px-5 text-center sm:min-h-0">
            <Lock className="h-8 w-8 text-primary" />
            <h2 className="mt-3 text-lg font-semibold sm:mt-5 sm:text-xl">
              Members-only lesson
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">This lesson is locked. Its video and files are available when released.</p>
          </div>
          )}
        </div>

        {embed && active?.video_description && (
          <div className="px-4 pb-6 sm:px-6">
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{active.video_description}</p>
          </div>
        )}

        <div className="flex flex-col items-stretch gap-4 border-t border-border px-4 py-5 sm:px-6 md:flex-row md:items-center md:justify-between md:px-8 md:py-6">
          <h1 className="text-xl font-semibold sm:text-2xl">{active?.title ?? ""}</h1>
          {next && (
            <button
              onClick={() => setCurrent(current + 1)}
              className="min-h-11 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Next: {next.title} →
            </button>
          )}
        </div>
      </div>

    </div>
  );
}
