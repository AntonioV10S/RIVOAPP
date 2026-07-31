import { Link } from 'react-router-dom';
import { CalendarCheck2 } from 'lucide-react';

export default function PrivacidadPage() {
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
          <h1 className="text-2xl font-bold text-slate-900">Política de Privacidad y Tratamiento de Datos Personales</h1>
          <p className="mt-1 text-sm text-slate-400">
            Última actualización: julio de 2026 · Elaborada conforme a la Ley Orgánica de
            Protección de Datos Personales del Ecuador (LOPDP)
          </p>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-semibold text-slate-900">1. Responsable del tratamiento</h2>
              <p className="mt-2">
                Rivo es operado por su titular como persona natural/negocio, con domicilio en
                Ecuador. Para cualquier consulta sobre esta política o para ejercer tus derechos
                sobre tus datos personales, puedes contactarnos por WhatsApp al{' '}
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

            <section>
              <h2 className="text-base font-semibold text-slate-900">2. Marco legal</h2>
              <p className="mt-2">
                Esta política se elabora conforme a la Ley Orgánica de Protección de Datos
                Personales del Ecuador (LOPDP) y sus reglamentos. Su objetivo es informarte de forma
                clara qué datos tratamos, con qué fin, y cuáles son tus derechos.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">3. Dos roles distintos frente a tus datos</h2>
              <p className="mt-2">
                Es importante distinguir dos tipos de datos personales que pasan por Rivo:
              </p>
              <ul className="mt-2 list-disc space-y-2 pl-5">
                <li>
                  <strong>Datos del negocio que se registra</strong> (tu nombre, correo, teléfono, el
                  nombre de tu negocio): aquí Rivo es{' '}
                  <strong>responsable del tratamiento</strong>.
                </li>
                <li>
                  <strong>Datos de los clientes de tu negocio</strong> (nombre y teléfono que tú
                  cargas para agendarles citas): aquí <strong>tu negocio es el responsable del
                  tratamiento</strong>, y Rivo actúa únicamente como{' '}
                  <strong>encargado del tratamiento</strong> — es decir, almacenamos y procesamos
                  esos datos siguiendo tus instrucciones (crear citas, enviar recordatorios), pero no
                  decidimos para qué se usan. Como dueño del negocio, eres tú quien debe contar con
                  la autorización de tus clientes para registrar sus datos y contactarlos.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">4. Qué datos recopilamos</h2>
              <p className="mt-2">De tu cuenta de negocio:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Nombre completo y correo electrónico del propietario/administrador.</li>
                <li>Nombre y teléfono del negocio.</li>
                <li>Credenciales de acceso (contraseña, almacenada de forma cifrada).</li>
                <li>
                  Estado de la conexión de WhatsApp de tu negocio (número vinculado, no el contenido
                  de conversaciones fuera de los mensajes automáticos que la propia plataforma
                  envía).
                </li>
              </ul>
              <p className="mt-3">De los clientes que registras en tu cuenta:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Nombre y número de teléfono.</li>
                <li>Historial de citas, servicios agendados y notas que tú mismo ingreses.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">5. Finalidad del tratamiento</h2>
              <p className="mt-2">Usamos estos datos únicamente para:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Crear y administrar tu cuenta y tu suscripción.</li>
                <li>Permitirte gestionar citas, clientes, servicios y profesionales.</li>
                <li>
                  Enviar los mensajes automáticos de WhatsApp que tú configuras (confirmación,
                  recordatorio, agradecimiento) a tus propios clientes.
                </li>
                <li>Brindarte soporte técnico.</li>
                <li>Cumplir obligaciones legales cuando corresponda.</li>
              </ul>
              <p className="mt-2">
                No vendemos ni compartimos tus datos ni los de tus clientes con terceros con fines
                comerciales o publicitarios.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">6. Conservación de datos</h2>
              <p className="mt-2">
                Conservamos tus datos y los de tus clientes mientras tu cuenta permanezca activa. Si
                cancelas tu cuenta, tus datos se eliminan o anonimizan dentro de un plazo razonable,
                salvo que exista una obligación legal de conservarlos por más tiempo.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">7. Terceros que procesan datos por nosotros</h2>
              <p className="mt-2">Para operar Rivo usamos los siguientes proveedores:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  <strong>Supabase</strong>: aloja nuestra base de datos y sistema de autenticación.
                  Es posible que los servidores de este proveedor se ubiquen fuera de Ecuador, lo que
                  implica una transferencia internacional de datos necesaria para el funcionamiento
                  del servicio.
                </li>
                <li>
                  <strong>WhatsApp</strong>: los mensajes automáticos se entregan a través de la red
                  de WhatsApp usando el número vinculado por tu propio negocio (ver también la
                  sección 6 de nuestros{' '}
                  <Link to="/terminos" className="font-medium text-primary-600 hover:underline">
                    Términos y Condiciones
                  </Link>
                  ).
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">8. Tus derechos</h2>
              <p className="mt-2">
                Conforme a la LOPDP, tienes derecho a: acceder a tus datos personales, rectificarlos
                si están desactualizados o son inexactos, solicitar su eliminación, oponerte a su
                tratamiento, solicitar su portabilidad, y a no ser objeto de decisiones basadas
                únicamente en tratamiento automatizado que te afecten de forma significativa.
              </p>
              <p className="mt-2">
                Si eres cliente de uno de los negocios que usa Rivo (es decir, tus datos fueron
                registrados por tu barbería, salón, etc.), debes dirigir estas solicitudes primero al
                negocio correspondiente, ya que es el responsable de tus datos. Si eres dueño de una
                cuenta Rivo, puedes ejercer tus derechos directamente con nosotros.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">9. Cómo ejercer tus derechos</h2>
              <p className="mt-2">
                Escríbenos por WhatsApp al{' '}
                <a
                  href="https://wa.me/593993044441"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary-600 hover:underline"
                >
                  +593 99 304 4441
                </a>{' '}
                indicando tu solicitud. Responderemos dentro de los plazos que establece la LOPDP.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">10. Seguridad</h2>
              <p className="mt-2">
                Aplicamos medidas técnicas razonables para proteger tu información: contraseñas
                cifradas, control de acceso por negocio (cada cuenta solo puede ver sus propios
                datos, nunca los de otro negocio), y conexiones cifradas (HTTPS) entre tu navegador y
                nuestros servidores.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-slate-900">11. Cambios a esta política</h2>
              <p className="mt-2">
                Podemos actualizar esta política para reflejar cambios en el servicio o en la
                normativa aplicable. La fecha de "última actualización" al inicio de esta página
                indica la versión vigente.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
