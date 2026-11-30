const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' });

/** Convierte `AAAA-MM-DD` en una fecha legible sin desplazarla por la zona horaria. */
export function formatDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return 'Sin fecha';
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? 'Sin fecha' : formatter.format(date);
}
