import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

const ESTILOS = {
  error: {
    wrap: 'bg-red-50 text-red-700 border-red-200',
    icon: AlertTriangle,
  },
  success: {
    wrap: 'bg-success-50 text-success-700 border-success-100',
    icon: CheckCircle2,
  },
  info: {
    wrap: 'bg-primary-50 text-primary-700 border-primary-100',
    icon: Info,
  },
};

export default function Alert({ type = 'info', children }) {
  const { wrap, icon: Icon } = ESTILOS[type] ?? ESTILOS.info;
  return (
    <div className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${wrap}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
