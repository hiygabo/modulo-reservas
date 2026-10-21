import type { ReactNode } from "react";

export function AuthShell({
  titulo,
  descripcion,
  children,
}: {
  titulo: string;
  descripcion: string;
  children: ReactNode;
}) {
  return (
    <div className="contenedor py-10 sm:py-16">
      <div className="mx-auto w-full max-w-xl border border-brand-100 bg-white">
        <section className="p-6 sm:p-10">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {titulo}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {descripcion}
            </p>
          </div>
          <div className="mt-7">{children}</div>
        </section>
      </div>
    </div>
  );
}
