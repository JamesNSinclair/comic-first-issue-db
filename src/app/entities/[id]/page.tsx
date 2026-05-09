import { EntityFollowButton } from "@/components/media/EntityFollowButton";
import type { TrackedEntity } from "@/types/media";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EntityPage({ params }: PageProps) {
  const { id } = await params;
  const entity: TrackedEntity = {
    id,
    entityType: "studio",
    externalSource: "local",
    externalId: id,
    name: decodeURIComponent(id)
  };

  return (
    <main className="mx-auto min-h-screen max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-sm font-black uppercase tracking-[0.24em] text-accent">Entity</p>
        <h1 className="mt-3 text-4xl font-black text-white light:text-ink">{entity.name}</h1>
        <p className="mt-2 text-sm text-white/60 light:text-ink/60">Follow people, studios, publishers, networks, and production companies locally.</p>
      </div>
      <EntityFollowButton entity={entity} />
    </main>
  );
}
