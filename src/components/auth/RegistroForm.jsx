import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, Loader2, Lock, Mail, User } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { crearEmpresaYPerfil } from '@/lib/registro';
import Alert from '@/components/ui/Alert';

const CLAVE_PENDIENTE = 'rivo_pending_registro';

/**
 * Formulario de registro de nueva empresa + usuario admin.
 * Se usa tanto en la página dedicada /auth/registro como embebido
 * directamente en la landing page, para que el usuario pueda crear
 * su cuenta sin salir de la página principal.
 */
export default function RegistroForm({ mostrarEnlaceLogin = true }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ empresa: '', nombre: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const supabase = createClient();

    // Guardamos estos datos ANTES de crear el usuario: si el proyecto de
    // Supabase exige confirmar el correo, el RPC que crea la empresa no
    // puede correr todavía (necesita sesión activa) — se recupera en
    // /auth/completar-registro una vez el usuario confirma su correo.
    window.localStorage.setItem(
      CLAVE_PENDIENTE,
      JSON.stringify({ empresa: form.empresa, nombre: form.nombre })
    );

    // 1. Crear el usuario en Supabase Auth
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/completar-registro`,
      },
    });

    if (signUpError) {
      setLoading(false);
      setError(
        signUpError.message.includes('already registered')
          ? 'Ese correo ya está registrado. Intenta iniciar sesión.'
          : 'No pudimos crear tu cuenta. Verifica tus datos e intenta de nuevo.'
      );
      return;
    }

    if (!signUpData.session) {
      // Confirmación de correo activada en el proyecto de Supabase
      setLoading(false);
      navigate('/auth/verifica-tu-correo');
      return;
    }

    // 2. Confirmación desactivada: ya hay sesión, creamos la empresa ya mismo
    const { error: rpcError } = await crearEmpresaYPerfil(supabase, {
      empresa: form.empresa,
      nombre: form.nombre,
      email: form.email,
    });

    setLoading(false);

    if (rpcError) {
      setError('Tu cuenta se creó, pero hubo un problema configurando tu empresa. Contáctanos.');
      return;
    }

    window.localStorage.removeItem(CLAVE_PENDIENTE);
    navigate('/onboarding');
  }

  return (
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
            onChange={(e) => update('empresa', e.target.value)}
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
            onChange={(e) => update('nombre', e.target.value)}
            className="input-field pl-9"
            placeholder="Tu nombre completo"
          />
        </div>
      </div>

      <div>
        <label className="label-field" htmlFor="email">Correo electrónico</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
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
            minLength={6}
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            className="input-field pl-9"
            placeholder="Mínimo 6 caracteres"
          />
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Comenzar prueba gratuita
      </button>

      <p className="text-center text-xs text-slate-400">
        Al registrarte aceptas nuestros{' '}
        <Link to="/terminos" className="underline hover:text-slate-600">
          Términos y Condiciones
        </Link>{' '}
        y nuestra{' '}
        <Link to="/privacidad" className="underline hover:text-slate-600">
          Política de Privacidad
        </Link>
        .
      </p>

      {mostrarEnlaceLogin && (
        <p className="text-center text-sm text-slate-500">
          ¿Ya tienes cuenta?{' '}
          <Link to="/auth/login" className="font-semibold text-primary-600 hover:underline">
            Inicia sesión
          </Link>
        </p>
      )}
    </form>
  );
}
