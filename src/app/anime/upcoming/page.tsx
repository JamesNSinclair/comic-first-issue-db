import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

export default function UpcomingAnimePage() {
  return (
    <MediaDiscoveryPage
      title="Upcoming Anime"
      endpoint="anime"
      category="upcoming"
      tabs={[
        { href: "/anime/seasonal", label: "Seasonal" },
        { href: "/anime/upcoming", label: "Upcoming" },
        { href: "/anime/trending", label: "Trending" },
        { href: "/anime/new-series", label: "New Series" }
      ]}
      emptyBody="No upcoming anime is available right now."
    />
  );
}
