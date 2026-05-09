export function DashboardSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-black text-white light:text-ink">{title}</h2>
      {children}
    </section>
  );
}
