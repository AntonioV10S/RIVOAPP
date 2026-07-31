/**
 * Utilidades compartidas para renderizar las plantillas de WhatsApp
 * (confirmación, recordatorio, completado) con los datos de una cita.
 */

export function formatearFecha(fechaISO) {
  if (!fechaISO) return '';
  const [anio, mes, dia] = fechaISO.split('-');
  return `${dia}/${mes}/${anio}`;
}

export function formatearHora(horaSQL) {
  return horaSQL?.slice(0, 5) ?? '';
}

export function renderPlantilla(plantilla, { cliente, servicio, fecha, hora, negocio }) {
  return (plantilla ?? '')
    .replaceAll('{{cliente}}', cliente ?? '')
    .replaceAll('{{servicio}}', servicio ?? '')
    .replaceAll('{{fecha}}', fecha ?? '')
    .replaceAll('{{hora}}', hora ?? '')
    .replaceAll('{{negocio}}', negocio ?? '');
}
