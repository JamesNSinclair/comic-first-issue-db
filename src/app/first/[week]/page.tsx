import { notFound } from "next/navigation";

import { IssueDashboard } from "@/components/IssueDashboard";
import { normalizeReleaseWeek, parseIsoDate } from "@/lib/utils/date";

type PageProps = {
  params: Promise<{
    week: string;
  }>;
};

export default async function FirstIssuesPage({ params }: PageProps) {
  const { week } = await params;
  const parsed = parseIsoDate(week);
  if (!parsed) {
    notFound();
  }

  return <IssueDashboard initialWeek={normalizeReleaseWeek(week)} mode="first" />;
}
