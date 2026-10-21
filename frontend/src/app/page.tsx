import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-brand-950">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/cancha-hero.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-brand-950/95 via-brand-950/85 to-brand-950/70 sm:bg-gradient-to-r sm:from-brand-950/95 sm:via-brand-950/80 sm:to-brand-900/30"
          aria-hidden="true"
        />

        <div className="contenedor relative flex min-h-[320px] items-center py-20 text-left sm:min-h-[380px] lg:py-28">
          <h1 className="font-display max-w-5xl text-4xl font-bold uppercase leading-[1.05] tracking-tight text-white sm:text-5xl xl:text-6xl">
            BIENVENIDO AL
            <span className="block">MODULO DE RESERVA DE CANCHAS</span>
          </h1>
        </div>
      </section>

      <div className="contenedor py-10 sm:py-12">
        <div className="mx-auto grid max-w-xl gap-3 sm:grid-cols-2">
          <Link
            href="/canchas"
            className="tarjeta flex flex-col items-center gap-3 p-6 text-center"
          >
            <span className="grid size-12 place-items-center bg-brand-50 text-brand-700">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="size-6"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="16"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M12 4v16M3 9h3v6H3M21 9h-3v6h3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="2.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
              </svg>
            </span>
            <span className="text-sm font-black uppercase tracking-[0.12em] text-brand-900">
              Reservar cancha
            </span>
            <span className="text-sm leading-6 text-slate-500">
              Consulta horarios y reserva tu próximo partido.
            </span>
          </Link>

          <Link
            href="/login"
            className="tarjeta flex flex-col items-center gap-3 p-6 text-center"
          >
            <span className="grid size-12 place-items-center bg-brand-50 text-brand-700">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="size-6"
                aria-hidden="true"
              >
                <circle
                  cx="12"
                  cy="8"
                  r="3.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M5 20c1.2-3.2 3.8-4.8 7-4.8s5.8 1.6 7 4.8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="text-sm font-black uppercase tracking-[0.12em] text-brand-900">
              Iniciar sesión
            </span>
            <span className="text-sm leading-6 text-slate-500">
              Accede a tu cuenta para ver y gestionar tus reservas.
            </span>
          </Link>
        </div>
      </div>
    </>
  );
}
