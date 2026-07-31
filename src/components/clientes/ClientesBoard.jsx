import { useMemo, useState } from 'react';
import { Plus, Search, UsersRound } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { useDashboardData } from '@/components/dashboard/DashboardDataProvider';
import TarjetaCliente from './TarjetaCliente';
import ModalCliente from './ModalCliente';

export default function ClientesBoard() {
  const { tenantId, clientes, setClientes } = useDashboardData();
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState(null);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return clientes;
    return clientes.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
    );
  }, [clientes, busqueda]);

  function abrirNuevo() {
    setClienteEditando(null);
    setModalAbierto(true);
  }

  function abrirEdicion(cliente) {
    setClienteEditando(cliente);
    setModalAbierto(true);
  }

  async function guardarCliente(form, id) {
    const supabase = createClient();

    if (id) {
      const { data, error } = await supabase
        .from('clients')
        .update(form)
        .eq('id', id)
        .select()
        .single();
      if (error) return { error };
      setClientes((prev) => prev.map((c) => (c.id === id ? data : c)));
    } else {
      const { data, error } = await supabase
        .from('clients')
        .insert({ ...form, tenant_id: tenantId })
        .select()
        .single();
      if (error) return { error };
      setClientes((prev) => [data, ...prev]);
    }

    setModalAbierto(false);
    return { ok: true };
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clientes</h1>
          <p className="text-sm text-slate-500">Administra la información de tus clientes</p>
        </div>
        <button onClick={abrirNuevo} className="btn-primary">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Nuevo cliente</span>
        </button>
      </div>

      <div className="relative mt-6">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="input-field pl-9"
          placeholder="Buscar por nombre o teléfono…"
        />
      </div>

      {filtrados.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 py-16 text-center text-slate-400">
          <UsersRound className="h-10 w-10" />
          <p className="text-sm font-medium">No se encontraron clientes</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((cliente) => (
            <TarjetaCliente key={cliente.id} cliente={cliente} onEditar={abrirEdicion} />
          ))}
        </div>
      )}

      {modalAbierto && (
        <ModalCliente
          clienteInicial={clienteEditando}
          onCerrar={() => setModalAbierto(false)}
          onGuardar={guardarCliente}
        />
      )}
    </div>
  );
}
