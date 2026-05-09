import { IssueDashboard } from "@/components/IssueDashboard";
import { currentReleaseWeek } from "@/lib/utils/date";

export default function ComicsPage() {
  return <IssueDashboard initialWeek={currentReleaseWeek()} mode="all" />;
}
