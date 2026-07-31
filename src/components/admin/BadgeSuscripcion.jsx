const CONFIG = {
  prueba: { label: 'Prueba', classes: 'bg-amber-50 text-amber-700 border-amber-200' },
  activo: { label: 'Activo', classes: 'bg-success-50 text-success-700 border-success-100' },
  suspendido: { label: 'Suspendido', classes: 'bg-red-50 text-red-700 border-red-200' },
  vencido: { label: 'Vencido', classes: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export default function BadgeSuscripcion({ estado }) {
  const info = CONFIG[estado] ?? CONFIG.prueba;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${info.classes}`}>
      {info.label}
    </span>
  );
}
