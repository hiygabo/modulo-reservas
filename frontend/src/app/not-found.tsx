import Link from "next/link";

export default function NotFound() {
  return (
    <div className="contenedor py-20 sm:py-28">
      <div className="tarjeta mx-auto max-w-xl p-8 text-center sm:p-10">
        <span className="mx-auto grid size-16 place-items-center  bg-brand-50 text-brand-700">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="size-8"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="8.5"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="m12 7.5 3 2.2-1.1 3.5h-3.8L9 9.7l3-2.2Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
          Error 404
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Esta página se fue del estadio
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          No encontramos la dirección que buscabas. Vuelve al inicio o
          consulta las canchas disponibles.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <Link href="/" className="btn btn-primario">
            Volver al inicio
          </Link>
          <Link href="/canchas" className="btn btn-secundario">
            Ver canchas
          </Link>
        </div>
      </div>
    </div>
  );
}
