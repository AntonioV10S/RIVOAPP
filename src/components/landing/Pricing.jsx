import { Check } from 'lucide-react';

const PLANES = [
  {
    nombre: 'Plan Básico',
    precio: '$15',
    periodo: '/mes',
    destacado: false,
    caracteristicas: [
      'Hasta 150 citas por mes',
      '1 número de WhatsApp conectado',
      'Confirmación y recordatorio 24h antes automáticos',
      'Historial de clientes',
    ],
  },
  {
    nombre: 'Plan Pro',
    precio: '$29',
    periodo: '/mes',
    destacado: true,
    caracteristicas: [
      'Citas ilimitadas',
      '1 número de WhatsApp conectado',
      'Plantillas de mensaje personalizables',
      'Historial de clientes y notas',
      'Soporte prioritario',
    ],
  },
];

export default function Pricing() {
  return (
    <section id="precios" className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Precios simples y claros</h2>
          <p className="mt-3 text-lg text-slate-600">Elige el plan que se ajuste a tu negocio.</p>
        </div>

        <div className="mx-auto mt-14 grid max-w-3xl gap-6 sm:grid-cols-2">
          {PLANES.map((plan) => (
            <div
              key={plan.nombre}
              className={`card relative ${
                plan.destacado ? 'border-2 border-primary-600 shadow-md' : ''
              }`}
            >
              {plan.destacado && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-600 px-3 py-1 text-xs font-semibold text-white">
                  Más popular
                </span>
              )}
              <h3 className="text-lg font-semibold text-slate-900">{plan.nombre}</h3>
              <p className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900">{plan.precio}</span>
                <span className="text-sm text-slate-500">{plan.periodo}</span>
              </p>

              <ul className="mt-6 space-y-3">
                {plan.caracteristicas.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-sm text-slate-600">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success-600" />
                    {c}
                  </li>
                ))}
              </ul>

              <a
                href="#registro"
                className={`mt-8 block w-full text-center ${plan.destacado ? 'btn-primary' : 'btn-secondary'}`}
              >
                Comenzar Prueba Gratuita
              </a>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-slate-500">
          Pago por transferencia bancaria, coordinado directamente por WhatsApp — sin tarjeta de
          crédito.
        </p>
      </div>
    </section>
  );
}
