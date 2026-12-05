import { useQuery } from "@tanstack/react-query";
import { getStudioDocument } from "@/lib/account/studios.functions";

export function StudioPanel({ kind, title }: { kind: "prompt-studio" | "caption-studio"; title: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["studio-document", kind],
    queryFn: () => getStudioDocument({ data: kind }),
    staleTime: Infinity,
  });

  if (isLoading) return <div className="grid min-h-[560px] place-items-center rounded-2xl border border-border bg-card text-sm text-muted-foreground">Loading {title}…</div>;
  if (error || !data) return <div className="grid min-h-[560px] place-items-center rounded-2xl border border-border bg-card px-6 text-center text-sm text-muted-foreground">This tool could not be loaded. Please try again.</div>;

  return (
    <iframe
      srcDoc={data}
      title={title}
      sandbox="allow-scripts allow-forms allow-downloads allow-popups allow-popups-to-escape-sandbox allow-same-origin"
      className="h-[calc(100dvh-10.5rem)] min-h-[640px] w-full rounded-2xl border border-border bg-card"
    />
  );
}
