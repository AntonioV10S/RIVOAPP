import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import Alert from '@/components/ui/Alert';

export default function ModalEmpresa({ empresaInicial, onCerrar, onGuardar }) {
  const [form, setForm] = useState({
    name: empresaInicial?.name ?? '',
    owner_email: empresaInicial?.owner_email ?? '',
    full_name: '',
    phone: empresaInicial?.phone ?? '',
    plan: empresaInicial?.plan ?? 'basico',
    subscription_status: empresaInicial?.subscription_status ?? 'prueba',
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

    // Al editar no se toca el usuario/login, así que full_name no aplica ahí.
    const { full_name, ...datosEmpresa } = form;
    const payload = empresaInicial ? datosEmpresa : form;

    const resultado = await onGuardar(payload, empresaInicial?.id);
    setCargando(false);
    if (resultado?.error) setError(resultado.error.mensaje ?? 'No se pudo guardar la empresa. Intenta de nuevo.');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {empresaInicial ? 'Editar empresa' : 'Nueva empresa'}
          </h2>
          <button onClick={onCerrar} className="rounded-lg p-1.5 text-slate-400 hover:bg-surface-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          <div>
            <label className="label-field">Nombre del negocio</label>
            <input
              required
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Correo del propietario</label>
            <input
              type="email"
              required
              disabled={!!empresaInicial}
              value={form.owner_email}
              onChange={(e) => update('owner_email', e.target.value)}
              className="input-field disabled:opacity-60"
            />
            {empresaInicial && (
              <p className="mt-1 text-xs text-slate-400">El correo de acceso no se puede cambiar aquí.</p>
            )}
          </div>

          {!empresaInicial && (
            <div>
              <label className="label-field">Nombre del propietario</label>
              <input
                required
                value={form.full_name}
                onChange={(e) => update('full_name', e.target.value)}
                className="input-field"
                placeholder="Quien va a iniciar sesión"
              />
              <p className="mt-1 text-xs text-slate-400">
                Se creará su usuario automáticamente con una contraseña temporal que verás al
                guardar.
              </p>
            </div>
          )}

          <div>
            <label className="label-field">Teléfono (opcional)</label>
            <input
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Plan</label>
              <select value={form.plan} onChange={(e) => update('plan', e.target.value)} className="input-field">
                <option value="basico">Básico</option>
                <option value="pro">Pro</option>
              </select>
            </div>
            <div>
              <label className="label-field">Estado</label>
              <select
                value={form.subscription_status}
                onChange={(e) => update('subscription_status', e.target.value)}
                className="input-field"
              >
                <option value="prueba">Prueba</option>
                <option value="activo">Activo</option>
                <option value="suspendido">Suspendido</option>
                <option value="vencido">Vencido</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={cargando} className="btn-primary w-full">
            {cargando && <Loader2 className="h-4 w-4 animate-spin" />}
            Guardar empresa
          </button>
        </form>
      </div>
    </div>
  );
}
