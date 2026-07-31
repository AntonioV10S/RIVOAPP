import { AlertOctagon, LogOut, MessageCircleQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SuspendidoPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-50 px-4">
      <div className="card max-w-md text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
          <AlertOctagon className="h-7 w-7 text-red-600" />
        </span>
        <h1 className="mt-5 text-xl font-bold text-slate-900">Tu acceso está pausado</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Tu período de prueba terminó o tu suscripción fue suspendida. Escríbenos por WhatsApp
          para coordinar el pago por transferencia y reactivar tu cuenta sin perder tu
          información.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href="https://wa.me/593993044441"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <MessageCircleQuestion className="h-4 w-4" />
            Contactar soporte por WhatsApp
          </a>
          <Link to="/auth/login" className="btn-secondary">
            <LogOut className="h-4 w-4" />
            Volver a intentar
          </Link>
        </div>
      </div>
    </main>
  );
}
