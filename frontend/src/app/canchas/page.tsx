import type { Metadata } from "next";
import { CanchasCliente } from "@/components/canchas/CanchasCliente";
import { RequireAuth } from "@/components/auth/RequireAuth";

export const metadata: Metadata = {
  title: "Canchas disponibles",
  description: "Consulta las canchas y sus horarios disponibles.",
};

export default function CanchasPage() {
  return (
    <RequireAuth rol="CLIENTE">
      <CanchasCliente />
    </RequireAuth>
  );
}
