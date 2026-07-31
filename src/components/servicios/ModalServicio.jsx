import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import Alert from '@/components/ui/Alert';

export default function ModalServicio({ servicioInicial, onCerrar, onGuardar }) {
  const [form, setForm] = useState({
    name: servicioInicial?.name ?? '',
    duration_minutes: servicioInicial?.duration_minutes ?? 30,
    price: servicioInicial?.price ?? '',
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
    const resultado = await onGuardar(
      {
        name: form.name,
        duration_minutes: Number(form.duration_minutes),
        price: Number(form.price) || 0,
      },
      servicioInicial?.id
    );
    setCargando(false);
    if (resultado?.error) setError('No se pudo guardar el servicio. Intenta de nuevo.');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {servicioInicial ? 'Editar servicio' : 'Nuevo servicio'}
          </h2>
          <button onClick={onCerrar} className="rounded-lg p-1.5 text-slate-400 hover:bg-surface-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          <div>
            <label className="label-field">Nombre del servicio</label>
            <input
              required
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="input-field"
              placeholder="Ej. Corte de cabello"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Duración (minutos)</label>
              <input
                type="number"
                required
                min={5}
                step={5}
                value={form.duration_minutes}
                onChange={(e) => update('duration_minutes', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Precio</label>
              <input
                type="number"
                required
                min={0}
                step={0.01}
                value={form.price}
                onChange={(e) => update('price', e.target.value)}
                className="input-field"
                placeholder="0.00"
              />
            </div>
          </div>

          <button type="submit" disabled={cargando} className="btn-primary w-full">
            {cargando && <Loader2 className="h-4 w-4 animate-spin" />}
            Guardar servicio
          </button>
        </form>
      </div>
    </div>
  );
}
