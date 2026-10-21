import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { GestionCanchas } from "@/components/empleado/GestionCanchas";

export const metadata: Metadata = {
  title: "Gestionar canchas",
  description: "Administra canchas, precios y horarios.",
};

export default function GestionCanchasPage() {
  return (
    <RequireAuth rol="EMPLEADO">
      <GestionCanchas />
    </RequireAuth>
  );
}
