import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

export default function TrendingTvPage() {
  return (
    <MediaDiscoveryPage
      title="Trending TV"
      endpoint="tv"
      category="trending"
      tabs={[
        { href: "/tv/upcoming", label: "Upcoming" },
        { href: "/tv/on-the-air", label: "On The Air" },
        { href: "/tv/airing-today", label: "Airing Today" },
        { href: "/tv/new-series", label: "New Series" },
        { href: "/tv/trending", label: "Trending" }
      ]}
      emptyBody="No trending TV shows are available right now."
    />
  );
}
