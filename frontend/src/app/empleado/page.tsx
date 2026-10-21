import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { PanelEmpleado } from "@/components/empleado/PanelEmpleado";

export const metadata: Metadata = {
  title: "Panel de empleado",
  description: "Verifica pagos y administra las reservas.",
};

export default function EmpleadoPage() {
  return (
    <RequireAuth rol="EMPLEADO">
      <PanelEmpleado />
    </RequireAuth>
  );
}
