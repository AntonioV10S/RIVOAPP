import PanelConfiguracion from '@/components/configuracion/PanelConfiguracion';

export default function ConfiguracionPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Configuración</h1>
      <p className="text-sm text-slate-500">Conecta tu WhatsApp y personaliza tus mensajes</p>

      <div className="mt-6 max-w-xl">
        <PanelConfiguracion />
      </div>
    </div>
  );
}
