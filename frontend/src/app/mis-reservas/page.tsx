import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { MisReservasCliente } from "@/components/reservas/MisReservasCliente";
import { Cargando } from "@/components/ui";

export const metadata: Metadata = {
  title: "Mis reservas",
  description: "Consulta tus reservas y comprobantes de pago.",
};

export default function MisReservasPage() {
  return (
    <Suspense fallback={<Cargando texto="Cargando reservas..." />}>
      <RequireAuth rol="CLIENTE">
        <MisReservasCliente />
      </RequireAuth>
    </Suspense>
  );
}
