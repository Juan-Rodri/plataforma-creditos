const bs = new Intl.NumberFormat('es-BO', {
  style: 'currency',
  currency: 'BOB',
});

// NUMERIC llega como string desde pg
export function formatBs(value: string | number | null | undefined): string {
  const n = Number(value ?? 0);
  return bs.format(n).replace('BOB', 'Bs');
}

const fechaCorta = new Intl.DateTimeFormat('es-BO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const fechaHora = new Intl.DateTimeFormat('es-BO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '-';
  return fechaCorta.format(new Date(value));
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '-';
  return fechaHora.format(new Date(value));
}
