import { ReactNode } from 'react';

// ---------------------------------------------------------------- Badge
const TONOS: Record<string, string> = {
  verde: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  rojo: 'bg-red-100 text-red-700 ring-red-200',
  amarillo: 'bg-amber-100 text-amber-700 ring-amber-200',
  azul: 'bg-sky-100 text-sky-700 ring-sky-200',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  violeta: 'bg-violet-100 text-violet-700 ring-violet-200',
};

export function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONOS[tone] ?? TONOS.slate}`}>
      {children}
    </span>
  );
}

// ------------------------------------------------- Estado -> Badge (dominio)
export function EstadoBadge({ estado }: { estado: string | null }) {
  switch (estado) {
    case 'pagada':
    case 'completado':
    case 'realizada':
    case 'confirmado':
      return <Badge tone="verde">{estado}</Badge>;
    case 'vencida':
    case 'en_mora':
    case 'rechazado':
      return <Badge tone="rojo">{estado.replace('_', ' ')}</Badge>;
    case 'parcial':
    case 'pendiente_confirmacion':
      return <Badge tone="amarillo">{estado.replaceAll('_', ' ')}</Badge>;
    case 'pendiente':
    case 'activo':
    case 'programada':
      return <Badge tone="azul">{estado}</Badge>;
    case 'leido':
      return <Badge tone="verde">leído ✓✓</Badge>;
    case 'entregado':
      return <Badge tone="azul">entregado ✓✓</Badge>;
    case 'enviado':
      return <Badge tone="slate">enviado ✓</Badge>;
    case 'fallido':
      return <Badge tone="rojo">fallido</Badge>;
    default:
      return <Badge>{estado ?? '-'}</Badge>;
  }
}

// ------------------------------------------------- Rol en cirugia -> Badge
export function RolBadge({ rol }: { rol: string | null }) {
  if (!rol) return null;
  const map: Record<string, { tone: string; label: string }> = {
    principal: { tone: 'violeta', label: 'cirujano principal' },
    asistente: { tone: 'azul', label: 'asistente' },
    anestesiologo: { tone: 'amarillo', label: 'anestesiólogo' },
  };
  const r = map[rol] ?? { tone: 'slate', label: rol };
  return <Badge tone={r.tone}>{r.label}</Badge>;
}

// ------------------------------------------------------------- StatCard
export function StatCard({
  label,
  value,
  hint,
  tone = 'slate',
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'emerald' | 'red' | 'amber' | 'sky' | 'slate' | 'violet';
}) {
  const colores: Record<string, string> = {
    emerald: 'text-emerald-600',
    red: 'text-red-600',
    amber: 'text-amber-600',
    sky: 'text-sky-600',
    violet: 'text-violet-600',
    slate: 'text-slate-800',
  };
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${colores[tone]}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

// ----------------------------------------------------------------- Card
export function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <header className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-800">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
      </header>
      <div className="overflow-x-auto p-5">{children}</div>
    </section>
  );
}

// --------------------------------------------------------------- Titulo
export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    </div>
  );
}

// ----------------------------------------------------------------- Tabla
export function Th({ children }: { children?: ReactNode }) {
  return (
    <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
      {children}
    </th>
  );
}

export function Td({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <td className={`whitespace-nowrap px-3 py-2.5 text-sm text-slate-700 ${className}`}>{children}</td>;
}
