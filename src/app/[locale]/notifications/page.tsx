// /notifications: las últimas 50 notificaciones de quien está conectado.
// (Desde la campana se abren en una ventana emergente: ver @modal/(.)notifications.)
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { NotificationList } from "@/components/NotificationList";
import { PageTitle } from "@/components/motion/PageTitle";

export default async function NotificationsPage() {
  const t = await getTranslations("notifications");
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pb-20 pt-6 sm:px-8 sm:pt-10">
      <PageTitle text={t("title")} />
      <Suspense fallback={<div className="h-64 rounded-[20px] bg-surface" aria-busy="true" />}>
        <NotificationList />
      </Suspense>
    </main>
  );
}
