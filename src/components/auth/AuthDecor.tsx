// Panel decorativo del inicio de sesión (solo en pantallas grandes): el titular
// de Hundo y un collage de portadas reales que flotan, como en la portada.
import { getTranslations } from "next-intl/server";
import { Cover } from "@/components/games/Cover";
import { WordReveal } from "@/components/motion/WordReveal";
import { getFeaturedCovers } from "@/lib/featured-covers";

// Rotación y retraso de cada portada del collage (hasta 6), en una grilla de 3.
const TILT = [
  { r: "-8deg", d: "0s" },
  { r: "5deg", d: "1.1s" },
  { r: "-4deg", d: "2s" },
  { r: "7deg", d: "0.6s" },
  { r: "-6deg", d: "1.6s" },
  { r: "4deg", d: "2.4s" },
];

export async function AuthDecor() {
  const [t, covers] = await Promise.all([getTranslations("home"), getFeaturedCovers(6)]);
  return (
    <div className="hidden flex-col gap-10 lg:flex">
      <div className="flex flex-col gap-4">
        <WordReveal text={t("title")} className="font-display text-6xl font-black uppercase leading-[0.92] xl:text-7xl" />
        <p className="max-w-md text-lg leading-relaxed text-soft">{t("subtitle")}</p>
      </div>
      {covers.length > 0 ? (
        <div aria-hidden="true" className="grid max-w-md grid-cols-3 gap-5">
          {covers.map((c, i) => (
            <div
              key={c.slug}
              className="animate-float motion-reduce:animate-none"
              style={{ "--r": TILT[i]!.r, animationDelay: TILT[i]!.d } as React.CSSProperties}
            >
              <Cover imageId={c.coverImageId} name={c.name} size="t_cover_big" className="shadow-[0_20px_40px_-16px_rgba(0,0,0,0.9)] ring-1 ring-white/10" />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
