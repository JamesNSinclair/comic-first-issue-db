import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

const tabs = [
  { href: "/tv/upcoming", label: "Upcoming" },
  { href: "/tv/on-the-air", label: "On The Air" },
  { href: "/tv/airing-today", label: "Airing Today" },
  { href: "/tv/new-series", label: "New Series" },
  { href: "/tv/trending", label: "Trending" }
];

export default function TvPage() {
  return <MediaDiscoveryPage title="TV Shows" endpoint="tv" category="on-the-air" tabs={tabs} emptyBody="Add TMDB credentials or try another TV category." />;
}
