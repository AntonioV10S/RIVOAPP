import { useState } from 'react';
import { ArrowRight, Ban, Loader2, MessageCircle, Phone, User, UserCog, UserX } from 'lucide-react';
import EstadoBadge from './EstadoBadge';

const SIGUIENTE_ESTADO = {
  pendiente: 'confirmada',
  confirmada: 'en_curso',
  en_curso: 'completada',
};

const LABEL_ACCION = {
  pendiente: 'Marcar confirmada',
  confirmada: 'Marcar atendiendo',
  en_curso: 'Marcar completada',
};

export default function TarjetaCita({ cita, onCambiarEstado, onCancelar, onNoAsistio }) {
  const [cargando, setCargando] = useState(false);
  const siguiente = SIGUIENTE_ESTADO[cita.status];

  async function avanzar() {
    if (!siguiente) return;
    setCargando(true);
    await onCambiarEstado(cita.id, siguiente);
    setCargando(false);
  }

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-slate-900">
            <User className="h-3.5 w-3.5 text-slate-400" />
            {cita.clients?.name}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
            <Phone className="h-3.5 w-3.5" />
            {cita.clients?.phone}
          </p>
        </div>
        <EstadoBadge estado={cita.status} />
      </div>

      <div className="mt-3 rounded-xl bg-surface-50 p-3">
        <p className="text-sm font-medium text-slate-800">{cita.service_name}</p>
        <p className="mt-1 text-xs text-slate-500">
          {cita.scheduled_date} · {cita.scheduled_time?.slice(0, 5)} · ${Number(cita.price_at_booking).toFixed(2)}
        </p>
        {cita.staff?.name && (
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <UserCog className="h-3.5 w-3.5" />
            {cita.staff.name}
          </p>
        )}
        {cita.notes && <p className="mt-1 text-xs italic text-slate-400">{cita.notes}</p>}
      </div>

      {(cita.confirmation_sent_at || cita.reminder_sent_at) && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-success-600">
          <MessageCircle className="h-3.5 w-3.5" />
          {cita.reminder_sent_at ? 'Recordatorio enviado por WhatsApp' : 'Confirmación enviada por WhatsApp'}
        </p>
      )}

      {siguiente && (
        <div className="mt-4 flex gap-2">
          <button onClick={avanzar} disabled={cargando} className="btn-success flex-1 py-2 text-sm">
            {cargando ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            {LABEL_ACCION[cita.status]}
          </button>
          <button
            onClick={() => onNoAsistio(cita.id)}
            disabled={cargando}
            className="btn-secondary px-3 py-2 text-sm"
            title="El cliente no asistió"
          >
            <UserX className="h-4 w-4" />
          </button>
          <button
            onClick={() => onCancelar(cita.id)}
            disabled={cargando}
            className="btn-secondary px-3 py-2 text-sm"
            title="Cancelar cita"
          >
            <Ban className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
