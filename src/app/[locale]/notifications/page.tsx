// /notifications: las últimas 50 notificaciones de quien está conectado.
// (Desde la campana se abren en una ventana emergente: ver @modal/(.)notifications.)
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { NotificationList } from "@/components/NotificationList";

export default async function NotificationsPage() {
  const t = await getTranslations("notifications");
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pb-20 pt-6 sm:px-8 sm:pt-10">
      <h1 className="font-display text-6xl font-black uppercase leading-[0.9]">{t("title")}</h1>
      <Suspense fallback={<div className="h-64 rounded-[20px] bg-surface" aria-busy="true" />}>
        <NotificationList />
      </Suspense>
    </main>
  );
}
