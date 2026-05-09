import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

export default function TrendingMoviesPage() {
  return (
    <MediaDiscoveryPage
      title="Trending Movies"
      endpoint="movies"
      category="trending"
      tabs={[
        { href: "/movies/upcoming", label: "Upcoming" },
        { href: "/movies/now-playing", label: "Now Playing" },
        { href: "/movies/trending", label: "Trending" }
      ]}
      emptyBody="No trending movies are available right now."
    />
  );
}
