import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const HOMES: Record<string, string> = {
  admin: '/dashboard',
  oficina: '/dashboard',
  medico: '/medicos',
  paciente: '/mi-plan',
};

export default async function Home() {
  const rol = (await cookies()).get('demo_rol')?.value;
  redirect(HOMES[rol ?? ''] ?? '/login');
}
