// Título y subtítulo de cada pantalla de cuenta, dentro de la tarjeta.
export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="flex flex-col items-center gap-1 text-center">
      <h1 className="font-display text-4xl font-black uppercase leading-none">{title}</h1>
      {subtitle ? <p className="text-sm text-soft">{subtitle}</p> : null}
    </header>
  );
}
