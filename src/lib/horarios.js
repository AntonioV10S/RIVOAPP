/**
 * Cálculo de horarios disponibles para un profesional+servicio+fecha.
 * Se usa tanto en el modal de "Nueva cita" del dashboard como en la
 * página pública de auto-reserva — es lógica pura (sin acceso a
 * browser ni a la base de datos), así que corre igual en cliente y
 * servidor.
 */

export function horaAMinutos(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutosAHora(mins) {
  const h = Math.floor(mins / 60).toString().padStart(2, '0');
  const m = (mins % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

export function diaDeSemana(fechaISO) {
  const [anio, mes, dia] = fechaISO.split('-').map(Number);
  return new Date(anio, mes - 1, dia).getDay();
}

/**
 * @param {object} params
 * @param {Array<{day_of_week:number,start_time:string,end_time:string}>} params.jornadas - staff_hours del profesional
 * @param {number} params.duracionMinutos - duración del servicio elegido
 * @param {Array<{scheduled_date:string,scheduled_time:string,duration_minutes_at_booking:number}>} params.ocupadas - citas activas de ese profesional
 * @param {string} params.fecha - fecha elegida, formato YYYY-MM-DD
 * @param {Date} [params.ahora] - "ahora" inyectable para pruebas; por defecto new Date()
 * @returns {string[]} horarios libres en formato HH:MM
 */
export function calcularHorariosDisponibles({ jornadas, duracionMinutos, ocupadas, fecha, ahora = new Date() }) {
  const dia = diaDeSemana(fecha);
  const jornada = (jornadas ?? []).find((h) => h.day_of_week === dia);
  if (!jornada) return [];

  const inicioJornada = horaAMinutos(jornada.start_time.slice(0, 5));
  const finJornada = horaAMinutos(jornada.end_time.slice(0, 5));

  const ocupados = (ocupadas ?? [])
    .filter((c) => c.scheduled_date === fecha)
    .map((c) => {
      const inicio = horaAMinutos(c.scheduled_time.slice(0, 5));
      return [inicio, inicio + c.duration_minutes_at_booking];
    });

  const esHoy = fecha === ahora.toISOString().slice(0, 10);
  const minutoActual = ahora.getHours() * 60 + ahora.getMinutes();

  const slots = [];
  for (let inicio = inicioJornada; inicio + duracionMinutos <= finJornada; inicio += 15) {
    if (esHoy && inicio <= minutoActual) continue;
    const fin = inicio + duracionMinutos;
    const seCruza = ocupados.some(([oIni, oFin]) => inicio < oFin && fin > oIni);
    if (!seCruza) slots.push(minutosAHora(inicio));
  }
  return slots;
}
