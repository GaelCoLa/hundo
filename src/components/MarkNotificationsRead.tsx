"use client";
// Al abrir la página de notificaciones, las marca como leídas. Se hace desde el
// navegador (y no al dibujar la página en el servidor) para que una precarga
// de la página no las marque antes de que la persona las vea.
import { useEffect } from "react";
import { markAllRead } from "@/app/[locale]/community-actions";

export function MarkNotificationsRead({ hasUnread }: { hasUnread: boolean }) {
  useEffect(() => {
    if (hasUnread) void markAllRead();
  }, [hasUnread]);
  return null;
}
