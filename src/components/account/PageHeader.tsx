export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="border-b border-border px-4 py-5 sm:px-6 md:px-8 md:py-6">
      <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
    </header>
  );
}
