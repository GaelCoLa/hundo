// Link a la política de privacidad, al pie de la tarjeta de cuenta.
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function PrivacyLink() {
  const t = useTranslations("auth");
  return (
    <p className="text-center text-xs text-muted">
      <Link href="/privacy" className="hover:text-soft hover:underline">
        {t("privacyLink")}
      </Link>
    </p>
  );
}
