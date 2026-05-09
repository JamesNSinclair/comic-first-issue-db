import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

export default function NewSeriesPage() {
  return (
    <MediaDiscoveryPage
      title="New Season 1 Shows"
      endpoint="tv"
      category="new-series"
      tabs={[
        { href: "/tv/upcoming", label: "Upcoming" },
        { href: "/tv/on-the-air", label: "On The Air" },
        { href: "/tv/airing-today", label: "Airing Today" },
        { href: "/tv/new-series", label: "New Series" },
        { href: "/tv/trending", label: "Trending" }
      ]}
      emptyBody="No new series are available right now."
    />
  );
}
