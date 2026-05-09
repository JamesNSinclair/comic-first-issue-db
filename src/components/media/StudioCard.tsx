import { PersonCard } from "@/components/media/PersonCard";
import type { TrackedEntity } from "@/types/media";

export function StudioCard({ entity }: { entity: TrackedEntity }) {
  return <PersonCard entity={entity} />;
}
