// Título de página: las palabras suben una por una (WordReveal) y debajo crece
// una rayita amarilla, la "firma" de Hundo en cada sección.
import { WordReveal } from "./WordReveal";

export function PageTitle({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-3">
      <WordReveal text={text} className="font-display text-6xl font-black uppercase leading-[0.9]" />
      <span aria-hidden="true" className="h-1.5 w-16 origin-left animate-grow-x rounded-full bg-accent motion-reduce:animate-none" />
    </div>
  );
}
