import { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  Download,
  Link2,
  Loader2,
  MessageSquareText,
  QrCode,
  RefreshCcw,
  Save,
  Smartphone,
} from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { apiFetch } from '@/lib/api';
import { useDashboardData } from '@/components/dashboard/DashboardDataProvider';
import Alert from '@/components/ui/Alert';
import EstadoConexion from './EstadoConexion';

const PLACEHOLDERS_AYUDA = ['cliente', 'servicio', 'fecha', 'hora', 'negocio'];

// Un QR real de WhatsApp es un texto corto. Si por un dato viejo/corrupto
// llega una imagen en base64 u otro texto larguísimo, <QRCodeSVG> revienta
// con "RangeError: Data too long" — mejor mostrar el placeholder que
// tronar toda la página.
function esQrValido(qr) {
  return typeof qr === 'string' && qr.length > 0 && qr.length < 800 && !qr.startsWith('data:');
}

function AyudaPlaceholders() {
  return (
    <p className="mt-2 text-xs text-slate-500">
      Usa{' '}
      {PLACEHOLDERS_AYUDA.map((p, i) => (
        <span key={p}>
          <code className="rounded bg-surface-100 px-1 py-0.5 text-xs">{`{{${p}}}`}</code>
          {i < PLACEHOLDERS_AYUDA.length - 1 ? ', ' : ' '}
        </span>
      ))}
      para personalizar el mensaje.
    </p>
  );
}

export default function PanelConfiguracion() {
  const { tenantId, slug, instancia, setInstancia, plantillas, setPlantillas } = useDashboardData();
  const [cargandoQR, setCargandoQR] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const [linkCopiado, setLinkCopiado] = useState(false);
  const [linkReserva, setLinkReserva] = useState('');
  const pollRef = useRef(null);
  const qrReservaRef = useRef(null);

  useEffect(() => {
    if (slug) setLinkReserva(`${window.location.origin}/reservar/${slug}`);
  }, [slug]);

  async function copiarLink() {
    await navigator.clipboard.writeText(linkReserva);
    setLinkCopiado(true);
    setTimeout(() => setLinkCopiado(false), 2000);
  }

  function descargarQRReserva() {
    const canvas = qrReservaRef.current?.querySelector('canvas');
    if (!canvas) return;
    const enlace = document.createElement('a');
    enlace.href = canvas.toDataURL('image/png');
    enlace.download = `qr-reservas-${slug || 'rivo'}.png`;
    enlace.click();
  }

  // Sondeo del estado de conexión mientras esté "conectando"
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

  function actualizarPlantilla(campo, valor) {
    setPlantillas((p) => ({ ...p, [campo]: valor }));
  }

  async function guardarPlantillas() {
    setGuardando(true);
    setGuardado(false);
    const supabase = createClient();
    const { error } = await supabase
      .from('tenants')
      .update({
        message_template_confirmacion: plantillas.message_template_confirmacion,
        message_template_recordatorio: plantillas.message_template_recordatorio,
        message_template_completado: plantillas.message_template_completado,
        enviar_mensaje_completado: plantillas.enviar_mensaje_completado,
      })
      .eq('id', tenantId);
    setGuardando(false);
    if (!error) {
      setGuardado(true);
      setTimeout(() => setGuardado(false), 2500);
    }
  }

  return (
    <div className="space-y-6">
      {slug && (
        <div className="card">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Link2 className="h-5 w-5 text-primary-600" />
            Link para que tus clientes agenden solos
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Compártelo en tu bio de Instagram o donde quieras. Tus clientes ven tus horarios
            libres y agendan sin necesidad de escribirte.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <input readOnly value={linkReserva} className="input-field flex-1 text-xs" />
            <button onClick={copiarLink} className="btn-secondary shrink-0 px-3 py-2.5">
              {linkCopiado ? <Check className="h-4 w-4 text-success-600" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>

          {linkReserva && (
            <div className="mt-4 flex flex-col items-center gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-between">
              <div ref={qrReservaRef} className="rounded-xl border border-slate-200 p-2">
                <QRCodeCanvas value={linkReserva} size={120} />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-sm text-slate-600">
                  Imprímelo y pégalo en tu local — tus clientes lo escanean con la cámara y caen
                  directo a tu página de reservas.
                </p>
                <button onClick={descargarQRReserva} className="btn-secondary mt-2">
                  <Download className="h-4 w-4" />
                  Descargar QR para imprimir
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Smartphone className="h-5 w-5 text-primary-600" />
            Conexión con WhatsApp
          </h2>
          <EstadoConexion estado={instancia?.status ?? 'desconectado'} />
        </div>

        <p className="mt-2 text-sm text-slate-500">
          Escanea este código con la app de WhatsApp de tu negocio: WhatsApp → Dispositivos
          vinculados → Vincular un dispositivo.
        </p>

        <div className="mt-5 flex flex-col items-center gap-4">
          {instancia?.status === 'conectado' ? (
            <Alert type="success">
              Tu WhatsApp ({instancia.phone_number || 'número vinculado'}) está conectado y listo
              para enviar notificaciones.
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

          {instancia?.last_error && (
            <Alert type="error">
              No se pudo conectar: {instancia.last_error}. Intenta generar el código de nuevo.
            </Alert>
          )}

          <button onClick={generarQR} disabled={cargandoQR} className="btn-primary">
            {cargandoQR ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
            {instancia?.status === 'conectado' ? 'Reconectar' : 'Generar código QR'}
          </button>
        </div>
      </div>

      <div className="card">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <MessageSquareText className="h-5 w-5 text-primary-600" />
          Mensajes automáticos de WhatsApp
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Se envían solos en cada momento clave de la cita, sin que tengas que escribirle tú al
          cliente.
        </p>

        <div className="mt-4">
          <label className="label-field">Al confirmar la cita</label>
          <textarea
            value={plantillas.message_template_confirmacion}
            onChange={(e) => actualizarPlantilla('message_template_confirmacion', e.target.value)}
            rows={3}
            className="input-field"
          />
        </div>

        <div className="mt-4">
          <label className="label-field">Recordatorio 24 horas antes</label>
          <textarea
            value={plantillas.message_template_recordatorio}
            onChange={(e) => actualizarPlantilla('message_template_recordatorio', e.target.value)}
            rows={3}
            className="input-field"
          />
        </div>

        <div className="mt-4">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={plantillas.enviar_mensaje_completado}
              onChange={(e) => actualizarPlantilla('enviar_mensaje_completado', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-600"
            />
            Enviar mensaje de agradecimiento al completar la cita
          </label>
          <textarea
            value={plantillas.message_template_completado}
            onChange={(e) => actualizarPlantilla('message_template_completado', e.target.value)}
            rows={3}
            disabled={!plantillas.enviar_mensaje_completado}
            className="input-field mt-2 disabled:opacity-50"
          />
        </div>

        <AyudaPlaceholders />

        <div className="mt-3 flex items-center gap-3">
          <button onClick={guardarPlantillas} disabled={guardando} className="btn-primary">
            {guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Guardar mensajes
          </button>
          {guardado && <span className="text-sm font-medium text-success-600">Guardado</span>}
        </div>
      </div>
    </div>
  );
}
