import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

const tabs = [
  { href: "/movies/upcoming", label: "Upcoming" },
  { href: "/movies/now-playing", label: "Now Playing" },
  { href: "/movies/trending", label: "Trending" }
];

export default function MoviesPage() {
  return <MediaDiscoveryPage title="Movies" endpoint="movies" category="upcoming" tabs={tabs} emptyBody="Add TMDB credentials or try another movie category." />;
}
