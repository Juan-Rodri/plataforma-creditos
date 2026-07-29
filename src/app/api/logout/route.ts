import { NextRequest, NextResponse } from 'next/server';

export function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL('/login', req.url));
  for (const c of ['demo_rol', 'demo_nombre', 'demo_paciente_id', 'demo_medico_id']) {
    res.cookies.delete(c);
  }
  return res;
}
