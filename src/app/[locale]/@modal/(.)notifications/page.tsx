// La campana abre las notificaciones en una ventana que baja desde la cabecera.
// "(.)notifications" intercepta /notifications cuando se llega con un link.
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Modal } from "@/components/Modal";
import { NotificationList } from "@/components/NotificationList";

export default async function NotificationsModal() {
  const t = await getTranslations("notifications");
  return (
    <Modal title={t("title")} variant="panel">
      <Suspense fallback={<div className="h-48 animate-pulse rounded-[20px] bg-bg/60" aria-busy="true" />}>
        <NotificationList inModal />
      </Suspense>
    </Modal>
  );
}
