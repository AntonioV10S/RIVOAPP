import { useState } from 'react';
import { Check, Copy, KeyRound, Pencil, Plus, Search, X } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { apiFetch } from '@/lib/api';
import BadgeSuscripcion from './BadgeSuscripcion';
import ModalEmpresa from './ModalEmpresa';

function formatearFecha(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' });
}

function estadoWhatsapp(empresa) {
  const instancia = Array.isArray(empresa.whatsapp_instances)
    ? empresa.whatsapp_instances[0]
    : empresa.whatsapp_instances;
  return instancia?.status === 'conectado';
}

function CampoCopiable({ etiqueta, valor }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    await navigator.clipboard.writeText(valor);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <div>
      <p className="text-xs font-medium text-slate-500">{etiqueta}</p>
      <div className="mt-1 flex items-center gap-2">
        <code className="flex-1 rounded-lg bg-white px-3 py-2 text-sm text-slate-900">{valor}</code>
        <button onClick={copiar} className="btn-secondary px-3 py-2">
          {copiado ? <Check className="h-4 w-4 text-success-600" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

export default function TablaEmpresas({ empresasIniciales }) {
  const [empresas, setEmpresas] = useState(empresasIniciales);
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [empresaEditando, setEmpresaEditando] = useState(null);
  const [credenciales, setCredenciales] = useState(null);

  const filtradas = empresas.filter((e) =>
    `${e.name} ${e.owner_email}`.toLowerCase().includes(busqueda.toLowerCase())
  );

  async function alternarEstado(empresa) {
    const nuevoEstado = empresa.subscription_status === 'suspendido' ? 'activo' : 'suspendido';
    const cambios = { subscription_status: nuevoEstado };
    if (nuevoEstado === 'activo' && !empresa.activated_at) {
      cambios.activated_at = new Date().toISOString();
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from('tenants')
      .update(cambios)
      .eq('id', empresa.id)
      .select('*, whatsapp_instances ( status )')
      .single();

    if (!error) {
      setEmpresas((prev) => prev.map((e) => (e.id === empresa.id ? data : e)));
    }
  }

  async function guardarEmpresa(form, id) {
    if (!id) {
      // Empresa nueva: crea también el usuario de acceso con contraseña temporal.
      const res = await apiFetch('/api/admin/crear-empresa', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) return { error: { mensaje: data.error } };

      setEmpresas((prev) => [data.tenant, ...prev]);
      setModalAbierto(false);
      setCredenciales({ nombre: data.tenant.name, ...data.credenciales });
      return { ok: true };
    }

    const supabase = createClient();
    const actual = empresas.find((e) => e.id === id);
    const cambios = { ...form };
    if (form.subscription_status === 'activo' && !actual?.activated_at) {
      cambios.activated_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('tenants')
      .update(cambios)
      .eq('id', id)
      .select('*, whatsapp_instances ( status )')
      .single();
    if (error) return { error: { mensaje: 'No se pudo guardar la empresa.' } };
    setEmpresas((prev) => prev.map((e) => (e.id === id ? data : e)));

    setModalAbierto(false);
    return { ok: true };
  }

  return (
    <div className="card">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-slate-900">Empresas registradas</h2>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="input-field w-56 pl-9"
              placeholder="Buscar empresa…"
            />
          </div>
          <button
            onClick={() => {
              setEmpresaEditando(null);
              setModalAbierto(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nueva</span>
          </button>
        </div>
      </div>

      {credenciales && (
        <div className="mt-4 rounded-2xl border border-primary-200 bg-primary-50 p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-primary-900">
              <KeyRound className="h-4 w-4" />
              Cuenta creada para {credenciales.nombre}
            </h3>
            <button
              onClick={() => setCredenciales(null)}
              className="rounded-lg p-1 text-primary-400 hover:bg-primary-100 hover:text-primary-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-xs text-primary-800">
            Copia estos datos y pásaselos al cliente por WhatsApp — no se van a volver a mostrar.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <CampoCopiable etiqueta="Correo" valor={credenciales.email} />
            <CampoCopiable etiqueta="Contraseña temporal" valor={credenciales.password} />
          </div>
        </div>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
              <th className="py-2.5 pr-4 font-medium">Empresa</th>
              <th className="py-2.5 pr-4 font-medium">Propietario</th>
              <th className="py-2.5 pr-4 font-medium">Plan</th>
              <th className="py-2.5 pr-4 font-medium">Estado</th>
              <th className="py-2.5 pr-4 font-medium">WhatsApp</th>
              <th className="py-2.5 pr-4 font-medium">Registro</th>
              <th className="py-2.5 pr-4 font-medium">Activación</th>
              <th className="py-2.5 pr-4 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.map((empresa) => (
              <tr key={empresa.id} className="border-b border-slate-50 last:border-0">
                <td className="py-3 pr-4 font-medium text-slate-800">{empresa.name}</td>
                <td className="py-3 pr-4 text-slate-500">{empresa.owner_email}</td>
                <td className="py-3 pr-4 capitalize text-slate-500">{empresa.plan}</td>
                <td className="py-3 pr-4">
                  <BadgeSuscripcion estado={empresa.subscription_status} />
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      estadoWhatsapp(empresa) ? 'text-success-600' : 'text-slate-400'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        estadoWhatsapp(empresa) ? 'bg-success-600' : 'bg-slate-300'
                      }`}
                    />
                    {estadoWhatsapp(empresa) ? 'Conectado' : 'Desconectado'}
                  </span>
                </td>
                <td className="py-3 pr-4 whitespace-nowrap text-slate-500">
                  {formatearFecha(empresa.created_at)}
                </td>
                <td className="py-3 pr-4 whitespace-nowrap text-slate-500">
                  {formatearFecha(empresa.activated_at)}
                </td>
                <td className="py-3 pr-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => alternarEstado(empresa)}
                      className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        empresa.subscription_status === 'suspendido'
                          ? 'bg-success-50 text-success-700 hover:bg-success-100'
                          : 'bg-red-50 text-red-600 hover:bg-red-100'
                      }`}
                    >
                      {empresa.subscription_status === 'suspendido' ? 'Activar' : 'Suspender'}
                    </button>
                    <button
                      onClick={() => {
                        setEmpresaEditando(empresa);
                        setModalAbierto(true);
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-surface-100 hover:text-slate-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtradas.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-400">No se encontraron empresas</p>
        )}
      </div>

      {modalAbierto && (
        <ModalEmpresa
          empresaInicial={empresaEditando}
          onCerrar={() => setModalAbierto(false)}
          onGuardar={guardarEmpresa}
        />
      )}
    </div>
  );
}
