const PERFILES = [
  {
    rol: 'admin',
    icono: '🛡️',
    nombre: 'Administrador',
    descripcion: 'Acceso total: finanzas, cobranza, pacientes, catálogo, médicos y bot',
    ve: ['Dashboard', 'Cobranza', 'Pacientes', 'Catálogo', 'Plantillas', 'Panel Médico', 'Bot WhatsApp'],
    color: 'hover:border-violet-400 hover:shadow-violet-100',
    badge: 'bg-violet-600',
  },
  {
    rol: 'oficina',
    icono: '💼',
    nombre: 'Oficina (Cobranza)',
    descripcion: 'Gestiona cuotas en mora, confirma comprobantes, catálogo y plantillas',
    ve: ['Dashboard', 'Cobranza', 'Pacientes', 'Catálogo', 'Plantillas', 'Bot WhatsApp'],
    color: 'hover:border-sky-400 hover:shadow-sky-100',
    badge: 'bg-sky-600',
  },
  {
    rol: 'medico',
    icono: '🩺',
    nombre: 'Médico',
    descripcion: 'Supervisa SUS cirugías y el estado de pago de sus pacientes',
    ve: ['Panel Médico (solo sus cirugías)'],
    color: 'hover:border-emerald-400 hover:shadow-emerald-100',
    badge: 'bg-emerald-600',
  },
  {
    rol: 'paciente',
    icono: '🧑',
    nombre: 'Paciente',
    descripcion: 'Consulta su plan de pago, cuotas pendientes e historial de abonos',
    ve: ['Mi Plan (solo su información)'],
    color: 'hover:border-amber-400 hover:shadow-amber-100',
    badge: 'bg-amber-600',
  },
];

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 p-6">
      <div className="w-full max-w-3xl">
        <div className="mb-8 text-center">
          <p className="text-4xl">🏥</p>
          <h1 className="mt-3 text-2xl font-bold text-white">Clínica Créditos</h1>
          <p className="mt-1 text-sm text-slate-300">
            Plataforma de cirugía a crédito — selecciona un perfil para explorar la demo
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {PERFILES.map((p) => (
            <a
              key={p.rol}
              href={`/api/login?rol=${p.rol}`}
              className={`group rounded-2xl border-2 border-transparent bg-white p-5 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl ${p.color}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">{p.icono}</span>
                <div>
                  <p className="font-bold text-slate-800">{p.nombre}</p>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white ${p.badge}`}>
                    {p.rol}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-500">{p.descripcion}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {p.ve.map((v) => (
                  <span key={v} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">
                    {v}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-sm font-semibold text-emerald-600 opacity-0 transition group-hover:opacity-100">
                Entrar como {p.nombre} →
              </p>
            </a>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Demo sin autenticación real — cada perfil ilustra los permisos del sistema
        </p>
      </div>
    </div>
  );
}
