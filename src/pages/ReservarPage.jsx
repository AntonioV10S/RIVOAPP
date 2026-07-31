import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarCheck2, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import ReservaForm from '@/components/reservas/ReservaForm';

/**
 * Antes esta página corría en el servidor con createServiceClient()
 * (service role, salta RLS) porque un visitante sin sesión necesita
 * ver servicios/horarios de un negocio ajeno. Ese secreto no puede
 * viajar al navegador, así que ahora la consulta pasa por el backend
 * (GET /api/reservas/:slug en whatsapp-service), que sigue siendo el
 * único lugar donde vive la service role key.
 */
export default function ReservarPage() {
  const { slug } = useParams();
  const [estado, setEstado] = useState('cargando'); // cargando | ok | no-encontrado
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      const res = await apiFetch(`/api/reservas/${slug}`, { auth: false, method: 'GET' });
      if (!res.ok) {
        if (activo) setEstado('no-encontrado');
        return;
      }
      const data = await res.json();
      if (activo) {
        setDatos(data);
        setEstado('ok');
      }
    }

    cargar();
    return () => {
      activo = false;
    };
  }, [slug]);

  if (estado === 'cargando') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (estado === 'no-encontrado') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-50 px-4 text-center">
        <p className="text-sm text-slate-500">No encontramos este negocio.</p>
      </div>
    );
  }

  const { negocio, servicios, empleados, citas } = datos;

  return (
    <main className="min-h-screen bg-surface-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-lg">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600">
            <CalendarCheck2 className="h-6 w-6 text-white" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">{negocio.nombre}</h1>
          <p className="mt-1 text-sm text-slate-500">Agenda tu cita en minutos</p>
        </div>

        {!negocio.disponible ? (
          <div className="card text-center text-sm text-slate-500">
            Este negocio no está aceptando reservas en línea por ahora.
          </div>
        ) : (
          <ReservaForm slug={slug} servicios={servicios} empleados={empleados} citasIniciales={citas} />
        )}
      </div>
    </main>
  );
}
