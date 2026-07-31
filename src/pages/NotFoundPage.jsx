import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface-50 px-4 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Página no encontrada</h1>
      <p className="text-sm text-slate-500">La página que buscas no existe o fue movida.</p>
      <Link to="/" className="btn-primary mt-2">
        Volver al inicio
      </Link>
    </main>
  );
}
