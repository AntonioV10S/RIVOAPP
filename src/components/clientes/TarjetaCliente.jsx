import { useState } from 'react';
import { ChevronDown, Pencil, Phone, StickyNote } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import EstadoBadge from '@/components/citas/EstadoBadge';

export default function TarjetaCliente({ cliente, onEditar }) {
  const [abierto, setAbierto] = useState(false);
  const [historial, setHistorial] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function toggleHistorial() {
    setAbierto((v) => !v);
    if (!abierto && historial === null) {
      setCargando(true);
      const supabase = createClient();
      const { data } = await supabase
        .from('appointments')
        .select('id, service, scheduled_date, status')
        .eq('client_id', cliente.id)
        .order('scheduled_date', { ascending: false });
      setHistorial(data ?? []);
      setCargando(false);
    }
  }

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">{cliente.name}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
            <Phone className="h-3.5 w-3.5" />
            {cliente.phone}
          </p>
          {cliente.notes && (
            <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-400">
              <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {cliente.notes}
            </p>
          )}
        </div>
        <button
          onClick={() => onEditar(cliente)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-surface-100 hover:text-slate-700"
        >
          <Pencil className="h-4 w-4" />
        </button>
      </div>

      <button
        onClick={toggleHistorial}
        className="mt-3 flex w-full items-center justify-between rounded-lg bg-surface-50 px-3 py-2 text-xs font-medium text-slate-600"
      >
        Historial de citas
        <ChevronDown className={`h-4 w-4 transition-transform ${abierto ? 'rotate-180' : ''}`} />
      </button>

      {abierto && (
        <div className="mt-2 space-y-2">
          {cargando && <p className="text-xs text-slate-400">Cargando…</p>}
          {historial?.length === 0 && <p className="text-xs text-slate-400">Sin citas registradas</p>}
          {historial?.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs">
              <div>
                <p className="font-medium text-slate-700">{c.service}</p>
                <p className="text-slate-400">{c.scheduled_date}</p>
              </div>
              <EstadoBadge estado={c.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
