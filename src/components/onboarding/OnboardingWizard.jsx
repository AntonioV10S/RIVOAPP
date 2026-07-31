import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowRight, Loader2, Plus, QrCode, RefreshCcw, UserCog } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { apiFetch } from '@/lib/api';
import Alert from '@/components/ui/Alert';
import TarjetaServicio from '@/components/servicios/TarjetaServicio';
import ModalServicio from '@/components/servicios/ModalServicio';
import TarjetaEmpleado from '@/components/empleados/TarjetaEmpleado';
import ModalEmpleado from '@/components/empleados/ModalEmpleado';

const PASOS = ['WhatsApp', 'Servicios', 'Empleados'];

// Un QR real de WhatsApp es un texto corto. Si por un dato viejo/corrupto
// llega una imagen en base64 u otro texto larguísimo, <QRCodeSVG> revienta
// con "RangeError: Data too long" — mejor mostrar el placeholder que
// tronar toda la página.
function esQrValido(qr) {
  return typeof qr === 'string' && qr.length > 0 && qr.length < 800 && !qr.startsWith('data:');
}

export default function OnboardingWizard({ tenantId, instanciaInicial, serviciosIniciales, empleadosIniciales }) {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(0);

  const [instancia, setInstancia] = useState(instanciaInicial);
  const [cargandoQR, setCargandoQR] = useState(false);
  const pollRef = useRef(null);

  const [servicios, setServicios] = useState(serviciosIniciales);
  const [modalServicioAbierto, setModalServicioAbierto] = useState(false);

  const [empleados, setEmpleados] = useState(empleadosIniciales);
  const [modalEmpleadoAbierto, setModalEmpleadoAbierto] = useState(false);

  useEffect(() => {
    if (instancia?.status !== 'conectando') {
      clearInterval(pollRef.current);
      return;
    }
    pollRef.current = setInterval(async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('whatsapp_instances')
        .select('*')
        .eq('tenant_id', tenantId)
        .single();
      if (data) setInstancia(data);
    }, 3000);
    return () => clearInterval(pollRef.current);
  }, [instancia?.status, tenantId]);

  async function generarQR() {
    setCargandoQR(true);
    const res = await apiFetch('/api/whatsapp/iniciar', { method: 'POST' });
    const data = await res.json();
    setCargandoQR(false);
    if (res.ok) {
      setInstancia((prev) => ({ ...prev, status: 'conectando', qr_code: data.qr }));
    }
  }

  async function guardarServicio(form, id) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('services')
      .insert({ ...form, tenant_id: tenantId })
      .select()
      .single();
    if (error) return { error };
    setServicios((prev) => [data, ...prev]);
    setModalServicioAbierto(false);
    return { ok: true };
  }

  async function guardarEmpleado(form, horarioActivo) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('staff')
      .insert({ ...form, tenant_id: tenantId })
      .select()
      .single();
    if (error) return { error };

    if (horarioActivo.length > 0) {
      const { error: errorHorario } = await supabase
        .from('staff_hours')
        .insert(horarioActivo.map((h) => ({ ...h, staff_id: data.id })));
      if (errorHorario) return { error: errorHorario };
    }

    const { data: conHorario } = await supabase
      .from('staff')
      .select('*, staff_hours(*)')
      .eq('id', data.id)
      .single();

    setEmpleados((prev) => [conHorario ?? data, ...prev]);
    setModalEmpleadoAbierto(false);
    return { ok: true };
  }

  function terminar() {
    navigate('/citas');
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          {PASOS.map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  i <= paso ? 'bg-primary-600 text-white' : 'bg-surface-100 text-slate-400'
                }`}
              >
                {i + 1}
              </div>
              {i < PASOS.length - 1 && (
                <div className={`h-1 flex-1 rounded-full ${i < paso ? 'bg-primary-600' : 'bg-surface-100'}`} />
              )}
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-sm font-medium text-slate-500">
          Paso {paso + 1} de {PASOS.length}: {PASOS[paso]}
        </p>
      </div>

      {paso === 0 && (
        <div className="card">
          <h2 className="text-lg font-bold text-slate-900">Conecta tu WhatsApp</h2>
          <p className="mt-2 text-sm text-slate-500">
            Escanea este código con la app de WhatsApp de tu negocio: WhatsApp → Dispositivos
            vinculados → Vincular un dispositivo. Así podrás enviar confirmaciones y recordatorios
            automáticos a tus clientes.
          </p>

          <div className="mt-5 flex flex-col items-center gap-4">
            {instancia?.status === 'conectado' ? (
              <Alert type="success">
                Tu WhatsApp ({instancia.phone_number || 'número vinculado'}) quedó conectado.
              </Alert>
            ) : esQrValido(instancia?.qr_code) ? (
              <div className="rounded-2xl border border-slate-200 p-4">
                <QRCodeSVG value={instancia.qr_code} size={200} />
              </div>
            ) : (
              <div className="flex h-52 w-52 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-slate-300">
                <QrCode className="h-12 w-12" />
              </div>
            )}

            <button onClick={generarQR} disabled={cargandoQR} className="btn-primary">
              {cargandoQR ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
              {instancia?.status === 'conectado' ? 'Reconectar' : 'Generar código QR'}
            </button>
          </div>
        </div>
      )}

      {paso === 1 && (
        <div className="card">
          <h2 className="text-lg font-bold text-slate-900">Agrega tu primer servicio</h2>
          <p className="mt-2 text-sm text-slate-500">
            Con su duración y precio, para que después puedas agendar citas eligiéndolo de una lista.
          </p>

          <div className="mt-4 space-y-3">
            {servicios.map((s) => (
              <TarjetaServicio key={s.id} servicio={s} ocultarAcciones />
            ))}
          </div>

          <button onClick={() => setModalServicioAbierto(true)} className="btn-secondary mt-4 w-full">
            <Plus className="h-4 w-4" />
            Agregar servicio
          </button>
        </div>
      )}

      {paso === 2 && (
        <div className="card">
          <h2 className="text-lg font-bold text-slate-900">Agrega tu primer profesional</h2>
          <p className="mt-2 text-sm text-slate-500">
            Define su horario semanal para que el sistema solo ofrezca citas cuando esté disponible.
          </p>

          <div className="mt-4 space-y-3">
            {empleados.map((e) => (
              <TarjetaEmpleado key={e.id} empleado={e} ocultarAcciones />
            ))}
          </div>

          <button onClick={() => setModalEmpleadoAbierto(true)} className="btn-secondary mt-4 w-full">
            <UserCog className="h-4 w-4" />
            Agregar profesional
          </button>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between">
        <button
          onClick={() => setPaso((p) => Math.max(0, p - 1))}
          disabled={paso === 0}
          className="btn-secondary disabled:opacity-0"
        >
          Atrás
        </button>

        <button
          onClick={paso === PASOS.length - 1 ? terminar : () => setPaso((p) => p + 1)}
          className="btn-primary"
        >
          {paso === PASOS.length - 1 ? 'Ir a mi panel' : 'Continuar (puedes hacerlo después)'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {modalServicioAbierto && (
        <ModalServicio onCerrar={() => setModalServicioAbierto(false)} onGuardar={guardarServicio} />
      )}
      {modalEmpleadoAbierto && (
        <ModalEmpleado onCerrar={() => setModalEmpleadoAbierto(false)} onGuardar={guardarEmpleado} />
      )}
    </div>
  );
}
