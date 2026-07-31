import { BellRing, CalendarClock, TrendingDown } from 'lucide-react';

const BENEFICIOS = [
  {
    icon: TrendingDown,
    color: 'text-primary-600 bg-primary-100',
    titulo: 'Reduce las inasistencias',
    descripcion:
      'Tus clientes reciben recordatorios y avisos automáticos, así que llegan a tiempo y olvidas menos citas.',
  },
  {
    icon: BellRing,
    color: 'text-success-600 bg-success-100',
    titulo: 'Notificaciones automáticas por WhatsApp',
    descripcion:
      'Tu cliente recibe la confirmación al agendar y un recordatorio 24 horas antes, sin que tengas que escribirle tú mismo.',
  },
  {
    icon: CalendarClock,
    color: 'text-primary-600 bg-primary-100',
    titulo: 'Panel simple de citas',
    descripcion:
      'Visualiza y cambia el estado de cada cita en un par de clics, desde el celular o la computadora.',
  },
];

export default function Benefits() {
  return (
    <section id="beneficios" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Todo lo que necesitas para atender mejor
        </h2>
        <p className="mt-3 text-lg text-slate-600">
          Sin jerga técnica. Sin complicaciones. Diseñado para tu día a día.
        </p>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {BENEFICIOS.map(({ icon: Icon, color, titulo, descripcion }) => (
          <div key={titulo} className="card">
            <span className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-6 w-6" strokeWidth={2} />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">{titulo}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{descripcion}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
