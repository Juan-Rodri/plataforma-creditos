import { cookies } from 'next/headers';
import { getCirugias } from '@/lib/queries';
import { formatBs, formatDate } from '@/lib/format';
import { Card, PageTitle, EstadoBadge, RolBadge, Th, Td, Badge } from '@/components/ui';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function MedicosPage() {
  const store = await cookies();
  const rol = store.get('demo_rol')?.value;
  const nombre = store.get('demo_nombre')?.value;
  // Rol medico: solo ve las cirugias donde participa
  const medicoId = rol === 'medico' ? store.get('demo_medico_id')?.value : undefined;

  const cirugias = await getCirugias(medicoId);

  const programadas = cirugias.filter((c) => c.estado === 'programada');
  const realizadas = cirugias.filter((c) => c.estado === 'realizada');

  // Resumen de participacion del medico logueado
  const esMedico = rol === 'medico';
  const comoPrincipal = cirugias.filter((c) => c.mi_rol === 'principal').length;
  const comoColaborador = cirugias.filter((c) => c.mi_rol && c.mi_rol !== 'principal').length;

  return (
    <>
      <PageTitle
        title="Panel Médico"
        subtitle={
          rol === 'medico'
            ? `${nombre} — supervisión de SUS cirugías y estado de pago de sus pacientes`
            : 'Supervisión de cirugías y estado de pago de los pacientes'
        }
      />

      {/* Resumen de participacion (solo vista medico) */}
      {esMedico && (
        <div className="mb-6 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
            <Badge tone="violeta">cirujano principal</Badge>
            <span className="text-lg font-bold text-slate-800">{comoPrincipal}</span>
            <span className="text-sm text-slate-500">cirugías tuyas</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
            <Badge tone="azul">colaborador</Badge>
            <span className="text-lg font-bold text-slate-800">{comoColaborador}</span>
            <span className="text-sm text-slate-500">donde apoyas a otro colega</span>
          </div>
        </div>
      )}

      <div className="mb-6">
        <Card title={`📅 Cirugías programadas (${programadas.length})`}>
          {programadas.length === 0 ? (
            <p className="text-sm text-slate-400">No hay cirugías programadas</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <Th>Fecha</Th><Th>Cirugía</Th><Th>Paciente</Th><Th>Equipo médico</Th>
                  {esMedico && <Th>Tu rol</Th>}
                  <Th>Costo</Th><Th>Estado pago</Th><Th>Saldo</Th><Th></Th>
                </tr>
              </thead>
              <tbody>
                {programadas.map((c) => (
                  <tr key={c.cirugia_id} className={`border-b border-slate-50 hover:bg-slate-50 ${esMedico && c.mi_rol !== 'principal' ? 'bg-sky-50/40' : ''}`}>
                    <Td className="font-medium">{formatDate(c.fecha_programada)}</Td>
                    <Td>{c.cirugia_nombre}</Td>
                    <Td>{c.paciente}</Td>
                    <Td className="text-slate-500">{c.medicos}</Td>
                    {esMedico && <Td><RolBadge rol={c.mi_rol} /></Td>}
                    <Td>{formatBs(c.costo_total)}</Td>
                    <Td><EstadoBadge estado={c.estado_plan} /></Td>
                    <Td className="font-semibold">{formatBs(c.saldo_pendiente)}</Td>
                    <Td>
                      <Link href={`/medicos/${c.cirugia_id}`} className="font-medium text-emerald-600 hover:underline">
                        Ver →
                      </Link>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <Card title={`✅ Historial de cirugías realizadas (${realizadas.length})`}>
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <Th>Fecha</Th><Th>Cirugía</Th><Th>Paciente</Th><Th>Equipo médico</Th>
              {esMedico && <Th>Tu rol</Th>}
              <Th>Costo</Th><Th>Estado pago</Th><Th>Saldo</Th><Th></Th>
            </tr>
          </thead>
          <tbody>
            {realizadas.map((c) => (
              <tr key={c.cirugia_id} className={`border-b border-slate-50 hover:bg-slate-50 ${esMedico && c.mi_rol !== 'principal' ? 'bg-sky-50/40' : ''}`}>
                <Td className="font-medium">{formatDate(c.fecha_programada)}</Td>
                <Td>{c.cirugia_nombre}</Td>
                <Td>{c.paciente}</Td>
                <Td className="text-slate-500">{c.medicos}</Td>
                {esMedico && <Td><RolBadge rol={c.mi_rol} /></Td>}
                <Td>{formatBs(c.costo_total)}</Td>
                <Td><EstadoBadge estado={c.estado_plan} /></Td>
                <Td className={Number(c.saldo_pendiente) > 0 ? 'font-semibold text-amber-600' : 'text-emerald-600'}>
                  {formatBs(c.saldo_pendiente)}
                </Td>
                <Td>
                  <Link href={`/medicos/${c.cirugia_id}`} className="font-medium text-emerald-600 hover:underline">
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
