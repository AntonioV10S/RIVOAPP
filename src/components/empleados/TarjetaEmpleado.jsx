import { Pencil, Phone, Power, PowerOff, User } from 'lucide-react';

const DIAS_CORTO = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default function TarjetaEmpleado({ empleado, onEditar, onCambiarActivo, ocultarAcciones = false }) {
  const diasQueTrabaja = (empleado.staff_hours ?? [])
    .slice()
    .sort((a, b) => a.day_of_week - b.day_of_week)
    .map((h) => DIAS_CORTO[h.day_of_week])
    .join(', ');

  return (
    <div className={`card ${!empleado.active ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="flex min-w-0 items-center gap-1.5 truncate text-sm font-semibold text-slate-900">
          <User className="h-3.5 w-3.5 text-slate-400" />
          {empleado.name}
        </p>
        {!empleado.active && (
          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
            Inactivo
          </span>
        )}
      </div>

      {empleado.phone && (
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
          <Phone className="h-3.5 w-3.5" />
          {empleado.phone}
        </p>
      )}

      <p className="mt-3 text-xs text-slate-500">
        {diasQueTrabaja ? `Trabaja: ${diasQueTrabaja}` : 'Sin horario configurado todavía'}
      </p>

      {!ocultarAcciones && (
        <div className="mt-4 flex gap-2">
          <button onClick={() => onEditar(empleado)} className="btn-secondary flex-1 py-2 text-sm">
            <Pencil className="h-4 w-4" />
            Editar
          </button>
          <button
            onClick={() => onCambiarActivo(empleado)}
            className="btn-secondary px-3 py-2 text-sm"
            title={empleado.active ? 'Desactivar profesional' : 'Activar profesional'}
          >
            {empleado.active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
          </button>
        </div>
      )}
    </div>
  );
}
