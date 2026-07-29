import { cookies } from 'next/headers';
import NavLink from '@/components/NavLink';

const NAV: { href: string; icon: string; label: string; roles: string[] }[] = [
  { href: '/dashboard', icon: '📊', label: 'Dashboard', roles: ['admin', 'oficina'] },
  { href: '/cobranza', icon: '💰', label: 'Cobranza', roles: ['admin', 'oficina'] },
  { href: '/pacientes', icon: '🧑‍🤝‍🧑', label: 'Pacientes', roles: ['admin', 'oficina'] },
  { href: '/catalogo', icon: '📋', label: 'Catálogo', roles: ['admin', 'oficina'] },
  { href: '/plantillas', icon: '✉️', label: 'Plantillas', roles: ['admin', 'oficina'] },
  { href: '/medicos', icon: '🩺', label: 'Panel Médico', roles: ['admin', 'medico'] },
  { href: '/bot', icon: '🤖', label: 'Bot WhatsApp', roles: ['admin', 'oficina'] },
  { href: '/mi-plan', icon: '💳', label: 'Mi Plan', roles: ['paciente'] },
];

const ROL_LABEL: Record<string, { texto: string; color: string }> = {
  admin: { texto: 'Administrador', color: 'bg-violet-600' },
  oficina: { texto: 'Oficina', color: 'bg-sky-600' },
  medico: { texto: 'Médico', color: 'bg-emerald-600' },
  paciente: { texto: 'Paciente', color: 'bg-amber-600' },
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  const rol = store.get('demo_rol')?.value ?? 'oficina';
  const nombre = store.get('demo_nombre')?.value ?? 'Demo';
  const rolInfo = ROL_LABEL[rol] ?? ROL_LABEL.oficina;

  const items = NAV.filter((n) => n.roles.includes(rol));

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-10 flex w-64 flex-col bg-slate-900 px-4 py-6">
        <div className="mb-6 px-2">
          <p className="text-lg font-bold text-white">🏥 Clínica Créditos</p>
          <p className="text-xs text-slate-400">Plataforma de cirugía a crédito</p>
        </div>

        <div className="mb-6 px-2">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold text-white ${rolInfo.color}`}>
            Vista: {rolInfo.texto}
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {items.map((n) => (
            <NavLink key={n.href} href={n.href} icon={n.icon}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-700 pt-4">
          <div className="flex items-center gap-3 px-2">
            <div className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white ${rolInfo.color}`}>
              {nombre.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{nombre}</p>
              <p className="text-xs text-slate-400">{rolInfo.texto}</p>
            </div>
          </div>
          <a href="/api/logout" className="mt-3 block px-2 text-xs text-slate-400 hover:text-white">
            Cambiar de perfil →
          </a>
        </div>
      </aside>

      {/* Contenido */}
      <main className="ml-64 flex-1 bg-slate-100 p-8">{children}</main>
    </div>
  );
}
