import { ReviewScorePanel } from "@/components/media/ReviewScorePanel";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ComicDetailPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <main className="mx-auto min-h-screen max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-sm font-black uppercase tracking-[0.24em] text-accent">Comic</p>
        <h1 className="mt-3 text-4xl font-black text-white light:text-ink">Comic Detail</h1>
        <p className="mt-2 text-sm text-white/60 light:text-ink/60">League issue id: {decodeURIComponent(id)}</p>
      </div>
      <ReviewScorePanel rating={null} />
    </main>
  );
}
