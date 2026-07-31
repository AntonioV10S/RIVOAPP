import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import Alert from '@/components/ui/Alert';

export default function ModalCliente({ clienteInicial, onCerrar, onGuardar }) {
  const [form, setForm] = useState({
    name: clienteInicial?.name ?? '',
    phone: clienteInicial?.phone ?? '',
    notes: clienteInicial?.notes ?? '',
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  function update(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setCargando(true);
    const resultado = await onGuardar(form, clienteInicial?.id);
    setCargando(false);
    if (resultado?.error) setError('No se pudo guardar el cliente. Intenta de nuevo.');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {clienteInicial ? 'Editar cliente' : 'Nuevo cliente'}
          </h2>
          <button onClick={onCerrar} className="rounded-lg p-1.5 text-slate-400 hover:bg-surface-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          <div>
            <label className="label-field">Nombre completo</label>
            <input
              required
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="input-field"
              placeholder="Ej. Carla Jiménez"
            />
          </div>

          <div>
            <label className="label-field">Teléfono (con código de país)</label>
            <input
              required
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="input-field"
              placeholder="Ej. +593987654321"
            />
          </div>

          <div>
            <label className="label-field">Notas (opcional)</label>
            <textarea
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              className="input-field"
              rows={2}
              placeholder="Preferencias, alergias, detalles útiles"
            />
          </div>

          <button type="submit" disabled={cargando} className="btn-primary w-full">
            {cargando && <Loader2 className="h-4 w-4 animate-spin" />}
            Guardar cliente
          </button>
        </form>
      </div>
    </div>
  );
}
