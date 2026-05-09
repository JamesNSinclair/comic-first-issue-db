import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

const tabs = [
  { href: "/anime/seasonal", label: "Seasonal" },
  { href: "/anime/upcoming", label: "Upcoming" },
  { href: "/anime/trending", label: "Trending" },
  { href: "/anime/new-series", label: "New Series" }
];

export default function AnimePage() {
  return <MediaDiscoveryPage title="Anime" endpoint="anime" category="seasonal" tabs={tabs} emptyBody="AniList did not return anime for this category." />;
}
