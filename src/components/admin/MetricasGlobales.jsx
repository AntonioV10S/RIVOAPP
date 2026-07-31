import { AlertTriangle, Building2, CalendarCheck2, Clock, DollarSign } from 'lucide-react';

// Debe reflejar los precios reales de components/landing/Pricing.jsx
const PRECIO_PLAN = { basico: 15, pro: 29 };

function StatCard({ label, valor, icon: Icon, color, destacada = false }) {
  return (
    <div className={`card ${destacada ? 'border-2 border-primary-600' : ''}`}>
      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 text-2xl font-extrabold text-slate-900">{valor}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}

export default function MetricasGlobales({ metricas, empresas = [] }) {
  const ingresoMensual = empresas
    .filter((e) => e.subscription_status === 'activo')
    .reduce((total, e) => total + (PRECIO_PLAN[e.plan] ?? 0), 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <StatCard
        label="Ingreso mensual estimado"
        valor={`$${ingresoMensual.toLocaleString('es')}`}
        icon={DollarSign}
        color="bg-success-100 text-success-600"
        destacada
      />
      <StatCard
        label="Total empresas"
        valor={(metricas?.total_tenants ?? 0).toLocaleString('es')}
        icon={Building2}
        color="bg-primary-100 text-primary-600"
      />
      <StatCard
        label="Empresas activas (pagando)"
        valor={(metricas?.tenants_activos ?? 0).toLocaleString('es')}
        icon={CalendarCheck2}
        color="bg-success-100 text-success-600"
      />
      <StatCard
        label="En período de prueba"
        valor={(metricas?.tenants_prueba ?? 0).toLocaleString('es')}
        icon={Clock}
        color="bg-amber-100 text-amber-600"
      />
      <StatCard
        label="Suspendidas / vencidas"
        valor={(metricas?.tenants_suspendidos ?? 0).toLocaleString('es')}
        icon={AlertTriangle}
        color="bg-red-100 text-red-600"
      />
    </div>
  );
}
