import { CalendarCheck2 } from 'lucide-react';
import RegistroForm from '@/components/auth/RegistroForm';

export default function RegistroPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-50 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600">
            <CalendarCheck2 className="h-6 w-6 text-white" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Crea tu negocio</h1>
          <p className="mt-1 text-center text-sm text-slate-500">
            14 días gratis, sin necesidad de tarjeta
          </p>
        </div>

        <RegistroForm />
      </div>
    </main>
  );
}
