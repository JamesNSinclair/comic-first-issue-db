import { IssueDashboard } from "@/components/IssueDashboard";
import { addDays, currentReleaseWeek } from "@/lib/utils/date";

export default function UpcomingComicsPage() {
  return <IssueDashboard initialWeek={addDays(currentReleaseWeek(), 7)} mode="all" />;
}
