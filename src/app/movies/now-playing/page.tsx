import { MediaDiscoveryPage } from "@/components/media/MediaDiscoveryPage";

export default function NowPlayingPage() {
  return (
    <MediaDiscoveryPage
      title="Now Playing"
      endpoint="movies"
      category="now-playing"
      tabs={[
        { href: "/movies/upcoming", label: "Upcoming" },
        { href: "/movies/now-playing", label: "Now Playing" },
        { href: "/movies/trending", label: "Trending" }
      ]}
      emptyBody="Add TMDB credentials to load theatrical releases."
    />
  );
}
