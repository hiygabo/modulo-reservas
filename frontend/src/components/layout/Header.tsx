"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSession } from "@/lib/session";

interface Enlace {
  href: string;
  texto: string;
}

function Marca() {
  return (
    <Link
      href="/"
      className="max-w-[240px] text-balance text-sm font-extrabold leading-[1.2] tracking-tight text-brand-900 sm:text-base"
      aria-label="Sistema de reservas para canchas deportivas, ir al inicio"
    >
      Sistema de reservas para canchas deportivas
    </Link>
  );
}

function IconoUsuario() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="size-5 shrink-0 text-brand-700"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="8"
        r="3.5"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M5 20c.7-3.2 3.5-5.5 7-5.5s6.3 2.3 7 5.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Header() {
  const { sesion, lista, cerrarSesion } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const cerrandoAlLlegar = useRef(false);

  useEffect(() => {
    if (!cerrandoAlLlegar.current || pathname !== "/") {
      return;
    }

    cerrandoAlLlegar.current = false;
    cerrarSesion();
  }, [pathname, cerrarSesion]);

  const enlaces: Enlace[] = [{ href: "/", texto: "Inicio" }];

  if (sesion?.usuario.rol === "CLIENTE") {
    enlaces.push(
      { href: "/canchas", texto: "Canchas" },
      { href: "/mis-reservas", texto: "Mis reservas" },
    );
  }

  if (sesion?.usuario.rol === "EMPLEADO") {
    enlaces.push(
      { href: "/empleado", texto: "Panel de pagos" },
      { href: "/empleado/canchas", texto: "Gestionar canchas" },
    );
  }

  const estaActivo = (href: string) => {
    if (href === "/" || href === "/empleado") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const salir = () => {
    setMenuAbierto(false);

    if (pathname === "/") {
      cerrarSesion();
      return;
    }

    cerrandoAlLlegar.current = true;
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-white text-slate-900">
      <div className="contenedor flex h-[72px] items-center justify-between gap-4">
        <Marca />

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Navegación principal"
        >
          {enlaces.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className={`px-3.5 py-2 text-sm font-semibold ${
                estaActivo(enlace.href)
                  ? "text-brand-700"
                  : "text-slate-700"
              }`}
            >
              {enlace.texto}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {!lista ? (
            <span className="h-9 w-28 animate-pulse bg-brand-100" />
          ) : sesion ? (
            <>
              <div className="flex items-center gap-2">
                <IconoUsuario />
                <p className="max-w-48 truncate text-sm font-semibold text-slate-700">
                  Hola, {sesion.usuario.nombre}
                </p>
              </div>
              <button
                type="button"
                onClick={salir}
                className="btn btn-sm text-brand-700"
              >
                Salir
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-semibold text-brand-800"
              >
                Ingresar
              </Link>
              <Link
                href="/registro"
                className="btn btn-sm text-brand-700"
              >
                Crear cuenta
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid size-10 place-items-center text-brand-800 md:hidden"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          aria-expanded={menuAbierto}
          aria-controls="menu-movil"
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="size-5"
            aria-hidden="true"
          >
            {menuAbierto ? (
              <path
                d="m6 6 12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </div>

      {menuAbierto && (
        <div
          id="menu-movil"
          className="border-t border-brand-100 bg-white px-4 pb-5 pt-3 text-slate-900 md:hidden"
        >
          <nav className="flex flex-col" aria-label="Navegación móvil">
            {enlaces.map((enlace) => (
              <Link
                key={enlace.href}
                href={enlace.href}
                onClick={() => setMenuAbierto(false)}
                className={`px-3 py-2.5 text-sm font-semibold ${
                  estaActivo(enlace.href)
                    ? "text-brand-700"
                    : "text-slate-700"
                }`}
              >
                {enlace.texto}
              </Link>
            ))}
          </nav>

          <div className="mt-3 border-t border-brand-100 pt-3">
            {sesion ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <IconoUsuario />
                  <p className="min-w-0 truncate text-sm font-semibold text-slate-700">
                    Hola, {sesion.usuario.nombre}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-sm text-brand-700"
                  onClick={salir}
                >
                  Salir
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMenuAbierto(false)}
                  className="btn btn-sm flex-1 text-brand-800"
                >
                  Ingresar
                </Link>
                <Link
                  href="/registro"
                  onClick={() => setMenuAbierto(false)}
                  className="btn btn-sm flex-1 text-brand-700"
                >
                  Crear cuenta
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
