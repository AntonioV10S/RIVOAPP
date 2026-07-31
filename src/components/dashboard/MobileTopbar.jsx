import { Link, useLocation } from 'react-router-dom';
import { CalendarDays, Scissors, Settings, UserCog, Users } from 'lucide-react';

const ITEMS = [
  { href: '/citas', label: 'Citas', icon: CalendarDays },
  { href: '/clientes', label: 'Clientes', icon: Users },
  { href: '/servicios', label: 'Servicios', icon: Scissors },
  { href: '/empleados', label: 'Equipo', icon: UserCog },
  { href: '/configuracion', label: 'Config.', icon: Settings },
];

export default function MobileTopbar() {
  const pathname = useLocation().pathname;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-slate-200 bg-white md:hidden">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const activo = pathname.startsWith(href);
        return (
          <Link
            key={href}
            to={href}
            className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium ${
              activo ? 'text-primary-600' : 'text-slate-500'
            }`}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
