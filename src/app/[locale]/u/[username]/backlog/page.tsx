// /u/<usuario>/backlog: la lista completa de "Quiero jugar" de un jugador.
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { Backlog, type BacklogEntry } from "@/components/profile/Backlog";

type Props = PageProps<"/[locale]/u/[username]/backlog">;

export default function BacklogPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-20 pt-6 sm:px-8 sm:pt-10">
      <Suspense fallback={<div className="h-64 rounded-[20px] bg-surface" aria-busy="true" />}>
        <List params={params} />
      </Suspense>
    </main>
  );
}

async function List({ params }: { params: Props["params"] }) {
  const { username } = await params;
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("id, username").eq("username", username.toLowerCase()).maybeSingle();
  if (!profile) notFound();
  const { data } = await supabase
    .from("backlog")
    .select("games(slug, name, cover_image_id)")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(500)
    .returns<{ games: { slug: string; name: string; cover_image_id: string | null } | null }[]>();
  const items: BacklogEntry[] = (data ?? [])
    .filter((b) => b.games)
    .map((b) => ({ slug: b.games!.slug, name: b.games!.name, coverImageId: b.games!.cover_image_id }));
  return (
    <>
      <Link href={`/u/${profile.username}`} className="self-start text-sm font-semibold text-accent hover:underline">
        ← @{profile.username}
      </Link>
      <Backlog username={profile.username} items={items} total={items.length} full />
    </>
  );
}
