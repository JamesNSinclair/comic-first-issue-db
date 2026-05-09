import { IssueDashboard } from "@/components/IssueDashboard";
import { currentReleaseWeek } from "@/lib/utils/date";

export default function ComicFirstIssuesPage() {
  return <IssueDashboard initialWeek={currentReleaseWeek()} mode="first" />;
}
