import Image from "next/image";

import type { MediaItem } from "@/types/media";

export function HeroCarousel({ items, title }: { items: MediaItem[]; title: string }) {
  const hero = items.find((item) => item.bannerImage) ?? items[0];

  return (
    <section className="relative min-h-[360px] overflow-hidden border-b border-white/10 light:border-black/10">
      {hero?.bannerImage ? (
        <Image src={hero.bannerImage} alt="" fill priority sizes="100vw" className="object-cover opacity-55" />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/25 light:from-white light:via-white/60" />
      <div className="relative mx-auto flex min-h-[360px] max-w-7xl flex-col justify-end px-4 pb-10 sm:px-6 lg:px-8">
        <p className="text-sm font-black uppercase tracking-[0.24em] text-accent">Fandom Roundup</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-black text-white light:text-ink sm:text-6xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm text-white/68 light:text-ink/68">
          Discover, favourite, and track releases across comics, movies, TV, anime, and the creators behind them.
        </p>
      </div>
    </section>
  );
}
