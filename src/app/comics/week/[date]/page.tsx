import { notFound } from "next/navigation";

import { IssueDashboard } from "@/components/IssueDashboard";
import { normalizeReleaseWeek, parseIsoDate } from "@/lib/utils/date";

type PageProps = {
  params: Promise<{ date: string }>;
};

export default async function ComicWeekPage({ params }: PageProps) {
  const { date } = await params;
  if (!parseIsoDate(date)) {
    notFound();
  }

  return <IssueDashboard initialWeek={normalizeReleaseWeek(date)} mode="all" />;
}
