import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase';

export default function AdminSidebar() {
  const navigate = useNavigate();

  async function cerrarSesion() {
    const supabase = createClient();
    await supabase.auth.signOut();
    navigate('/auth/login');
  }

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900">
          <ShieldCheck className="h-5 w-5 text-white" />
        </span>
        <div>
          <p className="text-sm font-bold text-slate-900">SuperAdmin</p>
          <p className="text-xs text-slate-400">Plataforma Rivo</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4">
        <span className="flex items-center gap-3 rounded-xl bg-primary-50 px-3 py-2.5 text-sm font-medium text-primary-700">
          <LayoutDashboard className="h-4.5 w-4.5" />
          Empresas
        </span>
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
