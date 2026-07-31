import { Link } from 'react-router-dom';
import { CalendarCheck2 } from 'lucide-react';

export default function Footer() {
  return (
    <>
      <section className="bg-primary-600">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-3xl font-bold text-white">Empieza hoy, es gratis por 14 días</h2>
          <p className="mt-3 text-primary-100">
            Sin compromisos. Configura tu negocio en minutos.
          </p>
          <a
            href="#registro"
            className="mt-7 inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-base font-semibold text-primary-700 shadow-sm transition hover:bg-primary-50"
          >
            Comenzar Prueba Gratuita de 14 Días
          </a>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
              <CalendarCheck2 className="h-4 w-4 text-white" />
            </span>
            <span className="text-sm font-semibold text-slate-700">Rivo</span>
          </div>
          <div className="flex items-center gap-5 text-sm text-slate-500">
            <Link to="/terminos" className="hover:text-slate-700 hover:underline">
              Términos y Condiciones
            </Link>
            <Link to="/privacidad" className="hover:text-slate-700 hover:underline">
              Privacidad
            </Link>
          </div>
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} Rivo. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </>
  );
}
