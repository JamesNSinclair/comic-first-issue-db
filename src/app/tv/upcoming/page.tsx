import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

export default function UpcomingTvPage() {
  return (
    <MediaDiscoveryPage
      title="Upcoming TV"
      endpoint="tv"
      category="upcoming"
      tabs={[
        { href: "/tv/upcoming", label: "Upcoming" },
        { href: "/tv/on-the-air", label: "On The Air" },
        { href: "/tv/airing-today", label: "Airing Today" },
        { href: "/tv/new-series", label: "New Series" },
        { href: "/tv/trending", label: "Trending" }
      ]}
      emptyBody="No upcoming TV shows are available right now."
    />
  );
}
