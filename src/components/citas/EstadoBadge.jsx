import { CalendarCheck2, CheckCircle2, Clock, Scissors, UserX, XCircle } from 'lucide-react';

export const ESTADOS = {
  pendiente: {
    label: 'Pendiente',
    icon: Clock,
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-estado-pendiente',
  },
  confirmada: {
    label: 'Confirmada',
    icon: CalendarCheck2,
    classes: 'bg-blue-50 text-primary-700 border-blue-200',
    dot: 'bg-estado-confirmada',
  },
  en_curso: {
    label: 'Atendiendo',
    icon: Scissors,
    classes: 'bg-violet-50 text-violet-700 border-violet-200',
    dot: 'bg-estado-curso',
  },
  completada: {
    label: 'Completada',
    icon: CheckCircle2,
    classes: 'bg-success-50 text-success-700 border-success-100',
    dot: 'bg-estado-completada',
  },
  cancelada: {
    label: 'Cancelada',
    icon: XCircle,
    classes: 'bg-slate-100 text-slate-500 border-slate-200',
    dot: 'bg-estado-cancelada',
  },
  no_asistio: {
    label: 'No asistió',
    icon: UserX,
    classes: 'bg-slate-100 text-slate-500 border-slate-200',
    dot: 'bg-estado-cancelada',
  },
};

export default function EstadoBadge({ estado }) {
  const info = ESTADOS[estado] ?? ESTADOS.pendiente;
  const Icon = info.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${info.classes}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {info.label}
    </span>
  );
}
