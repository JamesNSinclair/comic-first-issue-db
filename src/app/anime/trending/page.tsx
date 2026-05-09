import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

export default function TrendingAnimePage() {
  return (
    <MediaDiscoveryPage
      title="Trending Anime"
      endpoint="anime"
      category="trending"
      tabs={[
        { href: "/anime/seasonal", label: "Seasonal" },
        { href: "/anime/upcoming", label: "Upcoming" },
        { href: "/anime/trending", label: "Trending" },
        { href: "/anime/new-series", label: "New Series" }
      ]}
      emptyBody="No trending anime is available right now."
    />
  );
}
