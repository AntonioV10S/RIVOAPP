import { ShieldCheck } from 'lucide-react';
import RegistroForm from '@/components/auth/RegistroForm';

export default function RegistroSection() {
  return (
    <section id="registro" className="bg-surface-100 py-20">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Crea tu cuenta y empieza en minutos
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            Registra tu negocio, invita a tu equipo y conecta tu WhatsApp el mismo día.
            Sin instalaciones complicadas.
          </p>
          <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
            <ShieldCheck className="h-4 w-4 text-success-600" />
            14 días gratis · Sin tarjeta de crédito · Cancela cuando quieras
          </div>
        </div>

        <div>
          <RegistroForm />
        </div>
      </div>
    </section>
  );
}
