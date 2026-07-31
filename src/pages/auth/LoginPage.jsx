import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { CalendarCheck2, Loader2, Lock, Mail } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import Alert from '@/components/ui/Alert';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const supabase = createClient();
    const { data: signInData, error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setLoading(false);
      setError('Correo o contraseña incorrectos. Verifica tus datos e intenta de nuevo.');
      return;
    }

    // Un superadmin no tiene negocio propio — si no venía a una ruta
    // específica, lo mandamos directo a su panel en vez de /citas.
    let destino = searchParams.get('next');
    if (!destino) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', signInData.user.id)
        .single();
      destino = profile?.role === 'superadmin' ? '/admin' : '/citas';
    }

    setLoading(false);
    navigate(destino);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600">
            <CalendarCheck2 className="h-6 w-6 text-white" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Bienvenido de vuelta</h1>
          <p className="mt-1 text-sm text-slate-500">Ingresa a tu panel de citas</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          <div>
            <label className="label-field" htmlFor="email">Correo electrónico</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-9"
                placeholder="tu@negocio.com"
              />
            </div>
          </div>

          <div>
            <label className="label-field" htmlFor="password">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field pl-9"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Iniciar sesión
          </button>

          <p className="text-center text-sm text-slate-500">
            ¿No tienes cuenta?{' '}
            <Link to="/auth/registro" className="font-semibold text-primary-600 hover:underline">
              Crea tu negocio
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
