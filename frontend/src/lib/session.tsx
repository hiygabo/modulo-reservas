"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { EVENTO_NO_AUTORIZADO } from "./api";
import type { AuthResponse } from "./types";

const CLAVE_SESION = "aqua-cancha-sesion";
const EVENTO_SESION = "aqua:sesion";

interface ContextoSesion {
  sesion: AuthResponse | null;
  lista: boolean;
  iniciarSesion: (sesion: AuthResponse) => void;
  cerrarSesion: () => void;
}

const Contexto = createContext<ContextoSesion | null>(null);

function tokenVigente(token: string): boolean {
  try {
    const parte = token.split(".")[1];

    if (!parte) {
      return false;
    }

    const base64 = parte.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { exp?: number };

    if (!payload.exp) {
      return true;
    }

    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function obtenerSesionGuardada(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_SESION);
  } catch {
    return null;
  }
}

function suscribirSesion(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENTO_SESION, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENTO_SESION, callback);
  };
}

function obtenerSesionServidor(): string | null {
  return null;
}

function suscribirListo(): () => void {
  return () => undefined;
}

function obtenerListoCliente(): boolean {
  return true;
}

function obtenerListoServidor(): boolean {
  return false;
}

function emitirCambioSesion(): void {
  window.dispatchEvent(new Event(EVENTO_SESION));
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const sesionGuardada = useSyncExternalStore(
    suscribirSesion,
    obtenerSesionGuardada,
    obtenerSesionServidor,
  );
  const lista = useSyncExternalStore(
    suscribirListo,
    obtenerListoCliente,
    obtenerListoServidor,
  );

  const sesion = useMemo(() => {
    if (!sesionGuardada) {
      return null;
    }

    try {
      const guardada = JSON.parse(sesionGuardada) as AuthResponse;

      if (
        !guardada?.accessToken ||
        !guardada?.usuario?.id ||
        !tokenVigente(guardada.accessToken)
      ) {
        return null;
      }

      return guardada;
    } catch {
      return null;
    }
  }, [sesionGuardada]);

  const iniciarSesion = useCallback((nuevaSesion: AuthResponse) => {
    window.localStorage.setItem(
      CLAVE_SESION,
      JSON.stringify(nuevaSesion),
    );
    emitirCambioSesion();
  }, []);

  const cerrarSesion = useCallback(() => {
    window.localStorage.removeItem(CLAVE_SESION);
    emitirCambioSesion();
  }, []);

  useEffect(() => {
    const manejarNoAutorizado = () => {
      cerrarSesion();
    };

    window.addEventListener(
      EVENTO_NO_AUTORIZADO,
      manejarNoAutorizado,
    );

    return () => {
      window.removeEventListener(
        EVENTO_NO_AUTORIZADO,
        manejarNoAutorizado,
      );
    };
  }, [cerrarSesion]);

  const valor = useMemo(
    () => ({
      sesion,
      lista,
      iniciarSesion,
      cerrarSesion,
    }),
    [sesion, lista, iniciarSesion, cerrarSesion],
  );

  return (
    <Contexto.Provider value={valor}>{children}</Contexto.Provider>
  );
}

export function useSession(): ContextoSesion {
  const contexto = useContext(Contexto);

  if (!contexto) {
    throw new Error("useSession debe usarse dentro de SessionProvider");
  }

  return contexto;
}
