import { MailCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function VerificaTuCorreoPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-50 px-4">
      <div className="card max-w-md text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50">
          <MailCheck className="h-7 w-7 text-primary-600" />
        </span>
        <h1 className="mt-5 text-xl font-bold text-slate-900">Revisa tu correo</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Te enviamos un enlace de confirmación. Ábrelo para activar tu cuenta y luego
          inicia sesión para terminar de configurar tu negocio.
        </p>
        <Link to="/auth/login" className="btn-primary mt-6">
          Ir a iniciar sesión
        </Link>
      </div>
    </main>
  );
}
