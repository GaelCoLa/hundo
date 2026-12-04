"use client";
// Links principales de la cabecera. La sección en la que estás queda marcada
// con una pastilla que se desliza de un link a otro (Motion, mismo layoutId).
import { motion } from "motion/react";
import { Link, usePathname } from "@/i18n/navigation";

export function NavLinks({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <>
      {links.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`relative rounded-full px-3 py-1.5 transition-colors ${active ? "text-ink" : "text-soft hover:text-ink"}`}
          >
            {active ? (
              <motion.span
                layoutId="nav-active"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-full bg-surface ring-1 ring-line"
              />
            ) : null}
            {link.label}
          </Link>
        );
      })}
    </>
  );
}
