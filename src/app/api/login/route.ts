import { NextRequest, NextResponse } from 'next/server';

// Perfiles de la demo (simula la autenticacion real)
const PERFILES: Record<
  string,
  { nombre: string; cargo: string; home: string; pacienteId?: string; medicoId?: string }
> = {
  admin: { nombre: 'Administrador', cargo: 'admin', home: '/dashboard' },
  oficina: { nombre: 'Lucía — Oficina', cargo: 'oficina', home: '/dashboard' },
  medico: {
    nombre: 'Dr. José Zambrana',
    cargo: 'medico',
    home: '/medicos',
    medicoId: 'cccccccc-0000-0000-0000-000000000001',
  },
  paciente: {
    nombre: 'María Quispe',
    cargo: 'paciente',
    home: '/mi-plan',
    pacienteId: 'bbbbbbbb-0000-0000-0000-000000000001',
  },
};

export function GET(req: NextRequest) {
  const rol = req.nextUrl.searchParams.get('rol') ?? '';
  const perfil = PERFILES[rol];

  if (!perfil) return NextResponse.redirect(new URL('/login', req.url));

  const res = NextResponse.redirect(new URL(perfil.home, req.url));
  const opts = { path: '/', httpOnly: false } as const;

  res.cookies.set('demo_rol', rol, opts);
  res.cookies.set('demo_nombre', perfil.nombre, opts);

  if (perfil.pacienteId) res.cookies.set('demo_paciente_id', perfil.pacienteId, opts);
  else res.cookies.delete('demo_paciente_id');

  if (perfil.medicoId) res.cookies.set('demo_medico_id', perfil.medicoId, opts);
  else res.cookies.delete('demo_medico_id');

  return res;
}
