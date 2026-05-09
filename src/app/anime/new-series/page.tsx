import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

export default function NewAnimeSeriesPage() {
  return (
    <MediaDiscoveryPage
      title="New Anime Series"
      endpoint="anime"
      category="new-series"
      tabs={[
        { href: "/anime/seasonal", label: "Seasonal" },
        { href: "/anime/upcoming", label: "Upcoming" },
        { href: "/anime/trending", label: "Trending" },
        { href: "/anime/new-series", label: "New Series" }
      ]}
      emptyBody="No new anime series are available right now."
    />
  );
}
