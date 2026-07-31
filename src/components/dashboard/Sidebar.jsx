import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CalendarCheck2, LogOut, Scissors, Settings, UserCog, Users, CalendarDays } from 'lucide-react';
import { createClient } from '@/lib/supabase';

const ITEMS = [
  { href: '/citas', label: 'Citas', icon: CalendarDays },
  { href: '/clientes', label: 'Clientes', icon: Users },
  { href: '/servicios', label: 'Servicios', icon: Scissors },
  { href: '/empleados', label: 'Empleados', icon: UserCog },
  { href: '/configuracion', label: 'Configuración', icon: Settings },
];

export default function Sidebar({ empresa }) {
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  async function cerrarSesion() {
    const supabase = createClient();
    await supabase.auth.signOut();
    navigate('/auth/login');
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600">
          <CalendarCheck2 className="h-5 w-5 text-white" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">{empresa || 'Mi negocio'}</p>
          <p className="text-xs text-slate-400">Panel de gestión</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const activo = pathname.startsWith(href);
          return (
            <Link
              key={href}
              to={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                activo
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-slate-600 hover:bg-surface-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4.5 w-4.5" strokeWidth={2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <button
          onClick={cerrarSesion}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-4.5 w-4.5" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
