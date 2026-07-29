import { getPacientes } from '@/lib/queries';
import { formatBs } from '@/lib/format';
import { Card, PageTitle, EstadoBadge, Th, Td, Badge } from '@/components/ui';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function PacientesPage() {
  const pacientes = await getPacientes();

  return (
    <>
      <PageTitle title="Pacientes" subtitle="Cartera de pacientes — cada uno puede tener varias cirugías y planes" />

      <Card title={`${pacientes.length} pacientes registrados`}>
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <Th>Paciente</Th><Th>CI</Th><Th>WhatsApp</Th><Th>Cirugías</Th>
              <Th>Saldo total</Th><Th>Estado</Th><Th>Cuenta web</Th><Th></Th>
            </tr>
          </thead>
          <tbody>
            {pacientes.map((p) => (
              <tr key={p.paciente_id} className="border-b border-slate-50 hover:bg-slate-50">
                <Td className="font-medium">
                  {p.nombre} {p.paterno} {p.materno ?? ''}
                </Td>
                <Td>{p.documento_identidad}</Td>
                <Td>{p.telefono}</Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <Badge tone="azul">{p.total_cirugias}</Badge>
                    <span className="max-w-[220px] truncate text-xs text-slate-500" title={p.cirugias ?? ''}>
                      {p.cirugias ?? 'sin cirugías'}
                    </span>
                  </div>
                </Td>
                <Td className="font-semibold">{formatBs(p.saldo_total)}</Td>
                <Td><EstadoBadge estado={p.estado_plan} /></Td>
                <Td>{p.tiene_cuenta ? <Badge tone="verde">sí</Badge> : <Badge>solo bot</Badge>}</Td>
                <Td>
                  <Link
                    href={`/pacientes/${p.paciente_id}`}
                    className="font-medium text-emerald-600 hover:underline"
                  >
                    Ver →
                  </Link>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
