import { Link } from 'react-router-dom';
import { CalendarCheck2 } from 'lucide-react';

export default function TerminosPage() {
  return (
    <main className="min-h-screen bg-surface-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600">
            <CalendarCheck2 className="h-5 w-5 text-white" strokeWidth={2.25} />
          </span>
          <span className="text-lg font-bold text-slate-900">Rivo</span>
        </Link>

        <div className="card mt-6">
          <h1 className="text-2xl font-bold text-slate-900">Términos y Condiciones de Uso</h1>
          <p className="mt-1 text-sm text-slate-400">Última actualización: julio de 2026</p>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-semibold text-slate-900">1. Aceptación de estos términos</h2>
              <p className="mt-2">
                Al crear una cuenta o usar la plataforma Rivo ("Rivo", "el servicio", "nosotros"),
                aceptas estos Términos y Condiciones y nuestra{' '}
                <Link to="/privacidad" className="font-medium text-primary-600 hover:underline">
                  Política de Privacidad
                </Link>
                . Si no estás de acuerdo, no debes usar el servicio.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">2. Descripción del servicio</h2>
              <p className="mt-2">
                Rivo es una plataforma de gestión de citas para salones de belleza, barberías y
                negocios similares, que incluye administración de clientes, servicios y
                profesionales, notificaciones automáticas por WhatsApp y una página pública de
                auto-reserva. Rivo se ofrece bajo un modelo de suscripción mensual.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">3. Registro y cuenta</h2>
              <p className="mt-2">
                Debes proporcionar información veraz al registrar tu negocio (nombre, correo,
                teléfono) y eres responsable de mantener la confidencialidad de tu contraseña y de
                toda actividad que ocurra dentro de tu cuenta. Debes notificarnos de inmediato ante
                cualquier uso no autorizado.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">4. Planes, precios y forma de pago</h2>
              <p className="mt-2">
                Toda nueva cuenta inicia con un período de prueba gratuito de 14 días. Al finalizar,
                para continuar usando el servicio debes contratar un plan de pago. Actualmente el
                pago se realiza mediante <strong>transferencia bancaria</strong>, coordinada
                directamente por WhatsApp con nuestro equipo de soporte (ver sección 13). No se
                procesan pagos automáticos con tarjeta en este momento. La activación o suspensión
                del servicio según el estado de pago la gestiona el equipo de Rivo manualmente desde
                el panel administrativo.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">5. Suspensión por falta de pago</h2>
              <p className="mt-2">
                Si el período de prueba vence o un pago no se confirma dentro del plazo acordado, tu
                cuenta puede ser suspendida temporalmente. Esto no elimina tu información — al
                regularizar el pago, el acceso se restablece con tus datos intactos.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">
                6. Naturaleza de la integración con WhatsApp
              </h2>
              <p className="mt-2">
                Las notificaciones automáticas (confirmación de cita, recordatorios) se envían
                mediante una integración <strong>no oficial</strong> con WhatsApp (basada en el
                protocolo de WhatsApp Web), vinculada al número de WhatsApp del propio negocio
                mediante escaneo de código QR. Esta integración:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>No está afiliada, respaldada ni certificada por Meta/WhatsApp.</li>
                <li>
                  Conlleva un riesgo — bajo pero real — de que el número quede temporalmente
                  restringido por WhatsApp si se usa para volúmenes muy altos de mensajes o de forma
                  indebida.
                </li>
                <li>
                  Depende de que el dispositivo/número vinculado se mantenga activo y conectado a
                  internet.
                </li>
              </ul>
              <p className="mt-2">
                Rivo no garantiza la entrega ininterrumpida de mensajes por este medio y no se hace
                responsable por bloqueos o restricciones que WhatsApp aplique al número del negocio.
                Para negocios que requieran garantías contractuales de entrega, existe la alternativa
                de integrar la WhatsApp Cloud API oficial de Meta (de pago, gestionada aparte);
                puedes consultarnos si la necesitas.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">7. Uso aceptable</h2>
              <p className="mt-2">
                Te comprometes a usar Rivo únicamente para gestionar citas y comunicarte con tus
                propios clientes, con su consentimiento. Está prohibido usar la plataforma para
                enviar mensajes masivos no solicitados (spam), contenido ilegal, o para cualquier fin
                distinto a la gestión legítima de tu negocio.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">8. Datos de tus clientes</h2>
              <p className="mt-2">
                Como usuario de Rivo, eres responsable de contar con la autorización necesaria de
                tus propios clientes para registrar su nombre y teléfono en la plataforma y para
                contactarlos por WhatsApp. Más detalles sobre cómo tratamos esta información en
                nuestra{' '}
                <Link to="/privacidad" className="font-medium text-primary-600 hover:underline">
                  Política de Privacidad
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">9. Propiedad intelectual</h2>
              <p className="mt-2">
                El software, diseño y marca de Rivo son propiedad de sus desarrolladores. Tú
                conservas todos los derechos sobre la información de tu negocio y de tus clientes
                que ingreses a la plataforma.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">10. Limitación de responsabilidad</h2>
              <p className="mt-2">
                Rivo se ofrece "tal cual". Hacemos nuestro mejor esfuerzo por mantener el servicio
                disponible y seguro, pero no garantizamos que esté libre de interrupciones o
                errores. En la medida permitida por la ley, Rivo no será responsable por pérdidas
                indirectas derivadas del uso o la imposibilidad de uso del servicio, incluyendo fallas
                de la integración de WhatsApp descrita en la sección 6.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">11. Terminación</h2>
              <p className="mt-2">
                Puedes cancelar tu cuenta cuando quieras contactando a soporte. Rivo puede suspender
                o cerrar cuentas que incumplan estos términos, previa notificación cuando sea
                razonablemente posible.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">12. Cambios a estos términos</h2>
              <p className="mt-2">
                Podemos actualizar estos términos ocasionalmente. Si los cambios son sustanciales, te
                avisaremos por correo o WhatsApp. El uso continuado del servicio después de un cambio
                implica tu aceptación.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">13. Ley aplicable y contacto</h2>
              <p className="mt-2">
                Estos términos se rigen por las leyes de la República del Ecuador. Para cualquier
                consulta, reclamo o soporte, contáctanos por WhatsApp al{' '}
                <a
                  href="https://wa.me/593993044441"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary-600 hover:underline"
                >
                  +593 99 304 4441
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
