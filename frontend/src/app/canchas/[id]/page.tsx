import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { ReservarCancha } from "@/components/canchas/ReservarCancha";

export const metadata: Metadata = {
  title: "Reservar cancha",
  description: "Selecciona fecha, duración y horario para tu reserva.",
};

export default function ReservarCanchaPage() {
  return (
    <RequireAuth rol="CLIENTE">
      <ReservarCancha />
    </RequireAuth>
  );
}
