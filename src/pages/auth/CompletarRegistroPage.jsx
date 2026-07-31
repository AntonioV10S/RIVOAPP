import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Loader2, User } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { crearEmpresaYPerfil } from '@/lib/registro';
import Alert from '@/components/ui/Alert';

const CLAVE_PENDIENTE = 'rivo_pending_registro';

/**
 * Página a la que llega un usuario que ya confirmó su correo pero cuya
 * empresa nunca se creó (porque register_tenant necesita sesión, y al
 * momento del signUp todavía no la había). Si encuentra los datos
 * pendientes en localStorage los usa directo; si no (ej. confirmó el
 * correo en otro navegador/dispositivo), pide los datos de nuevo.
 */
export default function CompletarRegistroPage() {
  const navigate = useNavigate();
  const [estado, setEstado] = useState('verificando');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ empresa: '', nombre: '' });

  useEffect(() => {
    async function intentarCompletar() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate('/auth/login');
        return;
      }

      const pendienteRaw = window.localStorage.getItem(CLAVE_PENDIENTE);
      if (!pendienteRaw) {
        setEstado('formulario');
        return;
      }

      const pendiente = JSON.parse(pendienteRaw);
      const { error: rpcError } = await crearEmpresaYPerfil(supabase, {
        empresa: pendiente.empresa,
        nombre: pendiente.nombre,
        email: user.email,
      });

      if (rpcError) {
        setForm(pendiente);
        setError('No pudimos terminar de configurar tu empresa automáticamente. Confirma tus datos.');
        setEstado('formulario');
        return;
      }

      window.localStorage.removeItem(CLAVE_PENDIENTE);
      navigate('/onboarding');
    }

    intentarCompletar();
  }, [navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setEstado('guardando');

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error: rpcError } = await crearEmpresaYPerfil(supabase, {
      empresa: form.empresa,
      nombre: form.nombre,
      email: user.email,
    });

    if (rpcError) {
      setEstado('formulario');
      setError('No se pudo crear tu empresa. Intenta de nuevo.');
      return;
    }

    window.localStorage.removeItem(CLAVE_PENDIENTE);
    navigate('/onboarding');
  }

  if (estado === 'verificando' || estado === 'guardando') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-50 px-4">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          <p className="text-sm">Terminando de configurar tu cuenta…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-bold text-slate-900">Un último paso</h1>
          <p className="mt-1 text-sm text-slate-500">
            Confirma los datos de tu negocio para terminar de crear tu cuenta.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          <div>
            <label className="label-field" htmlFor="empresa">Nombre del negocio</label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="empresa"
                required
                value={form.empresa}
                onChange={(e) => setForm((f) => ({ ...f, empresa: e.target.value }))}
                className="input-field pl-9"
                placeholder="Ej. Salón Bella Vista"
              />
            </div>
          </div>

          <div>
            <label className="label-field" htmlFor="nombre">Tu nombre</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="nombre"
                required
                value={form.nombre}
                onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                className="input-field pl-9"
                placeholder="Tu nombre completo"
              />
            </div>
          </div>

          <button type="submit" className="btn-primary w-full">
            Terminar de crear mi cuenta
          </button>
        </form>
      </div>
    </main>
  );
}
