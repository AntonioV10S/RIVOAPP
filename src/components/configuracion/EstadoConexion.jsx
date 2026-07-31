import { CheckCircle2, Loader2, WifiOff, AlertTriangle } from 'lucide-react';

const CONFIG = {
  conectado: {
    label: 'Conectado',
    classes: 'bg-success-50 text-success-700 border-success-100',
    icon: CheckCircle2,
  },
  conectando: {
    label: 'Conectando…',
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Loader2,
  },
  desconectado: {
    label: 'Desconectado',
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
    icon: WifiOff,
  },
  error: {
    label: 'Error de conexión',
    classes: 'bg-red-50 text-red-700 border-red-200',
    icon: AlertTriangle,
  },
};

export default function EstadoConexion({ estado }) {
  const info = CONFIG[estado] ?? CONFIG.desconectado;
  const Icon = info.icon;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${info.classes}`}>
      <Icon className={`h-4 w-4 ${estado === 'conectando' ? 'animate-spin' : ''}`} />
      {info.label}
    </span>
  );
}
