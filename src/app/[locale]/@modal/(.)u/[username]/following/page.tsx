// "Seguidores"/"Seguidos" del perfil se abren en una ventana emergente.
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Modal } from "@/components/Modal";
import { FollowList } from "@/components/profile/FollowList";

export default async function FollowModal({ params }: PageProps<"/[locale]/u/[username]/following">) {
  const t = await getTranslations("follows");
  return (
    <Modal title={t("followingTitle")}>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-[20px] bg-bg/60" aria-busy="true" />}>
        <List params={params} />
      </Suspense>
    </Modal>
  );
}

async function List({ params }: { params: PageProps<"/[locale]/u/[username]/following">["params"] }) {
  const { username } = await params;
  return <FollowList username={username} kind="following" inModal />;
}
