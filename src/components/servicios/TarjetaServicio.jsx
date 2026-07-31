import { Clock, DollarSign, Pencil, PowerOff, Power } from 'lucide-react';

export default function TarjetaServicio({ servicio, onEditar, onCambiarActivo, ocultarAcciones = false }) {
  return (
    <div className={`card ${!servicio.active ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 truncate text-sm font-semibold text-slate-900">{servicio.name}</p>
        {!servicio.active && (
          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
            Inactivo
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center gap-4 text-sm text-slate-600">
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-slate-400" />
          {servicio.duration_minutes} min
        </span>
        <span className="flex items-center gap-1.5">
          <DollarSign className="h-4 w-4 text-slate-400" />
          {Number(servicio.price).toFixed(2)}
        </span>
      </div>

      {!ocultarAcciones && (
        <div className="mt-4 flex gap-2">
          <button onClick={() => onEditar(servicio)} className="btn-secondary flex-1 py-2 text-sm">
            <Pencil className="h-4 w-4" />
            Editar
          </button>
          <button
            onClick={() => onCambiarActivo(servicio)}
            className="btn-secondary px-3 py-2 text-sm"
            title={servicio.active ? 'Desactivar servicio' : 'Activar servicio'}
          >
            {servicio.active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
          </button>
        </div>
      )}
    </div>
  );
}
