import Image from "next/image";

import { FavouriteButton } from "@/components/media/FavouriteButton";
import { TrackingButton } from "@/components/media/TrackingButton";
import { createAniListAdapter } from "@/lib/media/adapters/anilist";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AnimeDetailPage({ params }: PageProps) {
  const { id } = await params;
  const item = await createAniListAdapter().detail?.(id);

  if (!item) {
    return (
      <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-black text-white light:text-ink">Anime unavailable</h1>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <section className="relative min-h-[420px] overflow-hidden">
        {item.bannerImage ? <Image src={item.bannerImage} alt="" fill priority className="object-cover opacity-50" /> : null}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20 light:from-white" />
        <div className="relative mx-auto flex min-h-[420px] max-w-7xl flex-col justify-end px-4 pb-10 sm:px-6 lg:px-8">
          <p className="text-sm font-black uppercase tracking-[0.24em] text-accent">Anime</p>
          <h1 className="mt-3 max-w-4xl text-5xl font-black text-white light:text-ink">{item.title}</h1>
          <p className="mt-4 max-w-3xl text-white/70 light:text-ink/70">{item.description}</p>
          <div className="mt-5 flex gap-2">
            <FavouriteButton item={item} />
            <TrackingButton item={item} />
          </div>
        </div>
      </section>
    </main>
  );
}
