import { NextRequest, NextResponse } from 'next/server';

const HOMES: Record<string, string> = {
  admin: '/dashboard',
  oficina: '/dashboard',
  medico: '/medicos',
  paciente: '/mi-plan',
};

// Que ve cada rol
const ACCESO: [string, string[]][] = [
  ['/dashboard', ['admin', 'oficina']],
  ['/cobranza', ['admin', 'oficina']],
  ['/pacientes', ['admin', 'oficina']],
  ['/medicos', ['admin', 'medico']],
  ['/bot', ['admin', 'oficina']],
  ['/catalogo', ['admin', 'oficina']],
  ['/plantillas', ['admin', 'oficina']],
  ['/mi-plan', ['paciente']],
];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const rol = req.cookies.get('demo_rol')?.value;

  // Sin sesion -> login
  if (!rol) {
    if (pathname === '/login') return NextResponse.next();
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Con sesion: fuera del login, y la raiz manda a su home
  if (pathname === '/login' || pathname === '/') {
    return NextResponse.redirect(new URL(HOMES[rol] ?? '/dashboard', req.url));
  }

  // Control de acceso por rol
  const regla = ACCESO.find(([ruta]) => pathname.startsWith(ruta));
  if (regla && !regla[1].includes(rol)) {
    return NextResponse.redirect(new URL(HOMES[rol] ?? '/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
