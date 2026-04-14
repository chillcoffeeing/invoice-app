export function formatearMoneda(valor: string | number): string {
  const n = typeof valor === 'string' ? Number(valor) : valor;
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(Number.isFinite(n) ? n : 0);
}

export function formatearFecha(fecha: string | Date): string {
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function fechaISO(fecha: string | Date): string {
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return d.toISOString().slice(0, 10);
}

export function etiquetaEstado(
  estado: 'BORRADOR' | 'PENDIENTE' | 'PAGADA',
): string {
  return { BORRADOR: 'Borrador', PENDIENTE: 'Pendiente', PAGADA: 'Pagada' }[
    estado
  ];
}
