import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta para reservar canchas deportivas.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      titulo="Crea tu cuenta"
      descripcion="Regístrate como cliente para reservar canchas y hacer seguimiento a tus pagos."
    >
      <RegisterForm />
    </AuthShell>
  );
}
