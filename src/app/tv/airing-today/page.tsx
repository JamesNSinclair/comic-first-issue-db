import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

export default function AiringTodayPage() {
  return (
    <MediaDiscoveryPage
      title="Airing Today"
      endpoint="tv"
      category="airing-today"
      tabs={[
        { href: "/tv/upcoming", label: "Upcoming" },
        { href: "/tv/on-the-air", label: "On The Air" },
        { href: "/tv/airing-today", label: "Airing Today" },
        { href: "/tv/new-series", label: "New Series" },
        { href: "/tv/trending", label: "Trending" }
      ]}
      emptyBody="No episodes are listed for today."
    />
  );
}
