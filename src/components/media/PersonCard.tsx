import Image from "next/image";
import Link from "next/link";

import type { TrackedEntity } from "@/types/media";

export function PersonCard({ entity }: { entity: TrackedEntity }) {
  return (
    <Link href={`/entities/${entity.id}`} className="flex items-center gap-3 rounded-md border border-white/10 bg-white/[0.04] p-3 light:border-black/10 light:bg-white/75">
      <div className="relative size-14 overflow-hidden rounded-md bg-white/10">
        {entity.imageUrl ? <Image src={entity.imageUrl} alt={entity.name} fill className="object-cover" /> : null}
      </div>
      <div>
        <p className="font-black text-white light:text-ink">{entity.name}</p>
        <p className="text-xs text-white/55 light:text-ink/55">{entity.entityType}</p>
      </div>
    </Link>
  );
}
