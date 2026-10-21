"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Cargando } from "@/components/ui";
import { useSession } from "@/lib/session";
import type { Rol } from "@/lib/types";

export function RequireAuth({
  children,
  rol,
}: {
  children: ReactNode;
  rol?: Rol;
}) {
  const { sesion, lista } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!lista || sesion) {
      return;
    }

    const destino = encodeURIComponent(pathname);
    router.replace(`/login?redirect=${destino}`);
  }, [lista, sesion, pathname, router]);

  if (!lista) {
    return <Cargando texto="Verificando sesión..." />;
  }

  if (!sesion) {
    return <Cargando texto="Redirigiendo al inicio de sesión..." />;
  }

  if (rol && sesion.usuario.rol !== rol) {
    const esEmpleado = sesion.usuario.rol === "EMPLEADO";

    return (
      <div className="contenedor py-16">
        <div className="tarjeta mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto grid size-14 place-items-center  bg-amber-50 text-amber-700">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="size-7"
              aria-hidden="true"
            >
              <path
                d="M12 8v5M12 16.5v.1M10.3 3.2 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.2a2 2 0 0 0-3.4 0Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Esta sección es para {rol === "EMPLEADO" ? "empleados" : "clientes"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Tu cuenta tiene un rol diferente. Puedes continuar desde tu área
            correspondiente.
          </p>
          <Link
            href={esEmpleado ? "/empleado" : "/mis-reservas"}
            className="btn btn-primario mt-6"
          >
            Ir a mi área
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
