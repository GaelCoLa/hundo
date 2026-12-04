// "Esqueletos" de carga: siluetas con la forma del contenido que va a aparecer
// (portada, títulos, filas), latiendo suave. Se usan como fallback de <Suspense>
// mientras llegan los datos, en vez de rectángulos grises sin forma.
// skeleton: un brillo que recorre el bloque mientras carga (ver globals.css).
const block = "skeleton rounded-[14px] bg-surface";

export function GameSkeleton() {
  return (
    <div aria-busy="true" className="grid items-start gap-10 lg:grid-cols-[1.15fr_1fr]">
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className={`${block} aspect-[3/4] w-40 shrink-0 sm:w-48`} />
        <div className="flex grow flex-col gap-3">
          <div className={`${block} h-14 w-3/4`} />
          <div className={`${block} h-5 w-1/2`} />
          <div className={`${block} h-24 w-full`} />
        </div>
      </div>
      <div className={`${block} h-72 rounded-[28px]`} />
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-10">
      <div className="flex items-center gap-5">
        <div className={`${block} size-20 rounded-[22px]`} />
        <div className="flex flex-col gap-2">
          <div className={`${block} h-12 w-64`} />
          <div className={`${block} h-4 w-40`} />
        </div>
      </div>
      <div className={`${block} h-60 rounded-[28px]`} />
      <ListSkeleton rows={4} />
    </div>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-[14px] bg-surface/60 p-3">
          <div className={`${block} h-16 w-12 shrink-0 rounded-lg bg-line`} />
          <div className="flex grow flex-col gap-2">
            <div className={`${block} h-4 w-1/2 bg-line`} />
            <div className={`${block} h-3 w-1/3 bg-line`} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function GridSkeleton({ items = 10 }: { items?: number }) {
  return (
    <div aria-busy="true" className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
      {Array.from({ length: items }, (_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <div className={`${block} aspect-[3/4] rounded-lg`} />
          <div className={`${block} h-4 w-3/4`} />
        </div>
      ))}
    </div>
  );
}
