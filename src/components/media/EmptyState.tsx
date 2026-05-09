export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.04] p-8 text-center light:border-black/10 light:bg-white/80">
      <p className="text-lg font-black text-white light:text-ink">{title}</p>
      <p className="mt-2 text-sm text-white/60 light:text-ink/60">{body}</p>
    </div>
  );
}
