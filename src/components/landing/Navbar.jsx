import { Link } from 'react-router-dom';
import { CalendarCheck2 } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600">
            <CalendarCheck2 className="h-5 w-5 text-white" strokeWidth={2.25} />
          </span>
          <span className="text-lg font-bold text-slate-900">Rivo</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a href="#beneficios" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Beneficios
          </a>
          <a href="#precios" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Precios
          </a>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/auth/login"
            className="text-sm font-semibold text-slate-700 hover:text-slate-900"
          >
            Iniciar sesión
          </Link>
          <a href="#registro" className="btn-primary">
            Prueba Gratis
          </a>
        </div>
      </nav>
    </header>
  );
}
