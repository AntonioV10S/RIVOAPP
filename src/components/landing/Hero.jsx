import { ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 to-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700">
            <MessageCircle className="h-3.5 w-3.5" />
            Notificaciones automáticas por WhatsApp
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Gestiona las citas de tu negocio y avisa a tus clientes{' '}
            <span className="text-primary-600">sin mover un dedo</span>
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            Organiza tus citas, reduce las inasistencias y confirma y recuerda cada cita a tus
            clientes automáticamente por WhatsApp. Todo desde un panel simple, pensado para
            salones y barberías como el tuyo.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#registro" className="btn-primary px-6 py-3 text-base">
              Comenzar Prueba Gratuita de 14 Días
              <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#beneficios" className="btn-secondary px-6 py-3 text-base">
              Ver cómo funciona
            </a>
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
            <ShieldCheck className="h-4 w-4 text-success-600" />
            Sin tarjeta de crédito. Cancela cuando quieras.
          </div>
        </div>

        <div className="relative">
          <div className="card mx-auto max-w-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Citas de hoy
            </p>
            <ul className="mt-4 space-y-3">
              {[
                { nombre: 'María Torres', servicio: 'Corte y peinado', estado: 'Completada', color: 'bg-estado-completada' },
                { nombre: 'Luis Vera', servicio: 'Corte + barba', estado: 'Atendiendo', color: 'bg-estado-curso' },
                { nombre: 'Ana Cedeño', servicio: 'Manicure', estado: 'Pendiente', color: 'bg-estado-pendiente' },
              ].map((c) => (
                <li
                  key={c.nombre}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-surface-50 p-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{c.nombre}</p>
                    <p className="text-xs text-slate-500">{c.servicio}</p>
                  </div>
                  <span className={`h-2.5 w-2.5 rounded-full ${c.color}`} />
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-success-50 p-3 text-xs font-medium text-success-700">
              <MessageCircle className="h-4 w-4" />
              Mensaje de WhatsApp enviado a María Torres
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
