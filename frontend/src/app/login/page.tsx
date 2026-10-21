import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { Cargando } from "@/components/ui";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu cuenta para reservar canchas deportivas.",
};

export default function LoginPage() {
  return (
    <AuthShell
      titulo="Inicia sesión"
      descripcion="Accede a tu cuenta para reservar una cancha y gestionar tus pagos."
    >
      <Suspense fallback={<Cargando texto="Preparando el formulario..." />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
