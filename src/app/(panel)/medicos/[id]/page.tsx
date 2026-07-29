import { getCirugiaDetalle } from '@/lib/queries';
import { formatBs, formatDate } from '@/lib/format';
import { Card, PageTitle, EstadoBadge, RolBadge, Th, Td, Badge } from '@/components/ui';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function CirugiaDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { cirugia, equipo, plan, cuotas } = await getCirugiaDetalle(id);

  if (!cirugia) notFound();

  const pagadas = cuotas.filter((c) => c.estado === 'pagada').length;

  return (
    <>
      <Link href="/medicos" className="text-sm text-slate-500 hover:text-emerald-600">
        ← Volver al panel médico
      </Link>

      <div className="mt-2">
        <PageTitle
          title={cirugia.cirugia_nombre}
          subtitle={`Programada: ${formatDate(cirugia.fecha_programada)}`}
        />
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-3">
        {/* Ficha de la cirugia */}
        <Card title="🩺 Cirugía">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Estado</dt><dd><EstadoBadge estado={cirugia.estado} /></dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Costo total</dt><dd className="font-semibold">{formatBs(cirugia.costo_total)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Fecha</dt><dd>{formatDate(cirugia.fecha_programada)}</dd></div>
          </dl>
          {cirugia.cirugia_descripcion && (
            <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-500">{cirugia.cirugia_descripcion}</p>
          )}
          {cirugia.observaciones && (
            <p className="mt-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-700">
              📝 {cirugia.observaciones}
            </p>
          )}
        </Card>

        {/* Paciente */}
        <Card title="🧑 Paciente">
          <p className="font-semibold text-slate-800">{cirugia.paciente}</p>
          <dl className="mt-2 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">CI</dt><dd>{cirugia.documento_identidad}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">WhatsApp</dt><dd>{cirugia.telefono}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Nacimiento</dt><dd>{formatDate(cirugia.fecha_nacimiento)}</dd></div>
          </dl>
          <Link
            href={`/pacientes/${cirugia.paciente_id}`}
            className="mt-3 inline-block text-sm font-medium text-emerald-600 hover:underline"
          >
            Ver ficha financiera →
          </Link>
        </Card>

        {/* Estado de pago */}
        {plan && (
          <Card title="💳 Estado de pago">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Plan</dt><dd><Badge tone={plan.tipo_plan === 'credito' ? 'violeta' : 'azul'}>{plan.tipo_plan}</Badge></dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Financiado</dt><dd>{formatBs(plan.monto_financiado)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Saldo</dt><dd className="font-bold text-sky-600">{formatBs(plan.saldo_pendiente)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Cuotas</dt><dd>{pagadas} de {plan.numero_cuotas} pagadas</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Estado</dt><dd><EstadoBadge estado={plan.estado} /></dd></div>
            </dl>
          </Card>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Equipo medico */}
        <Card title={`Equipo médico (${equipo.length})`}>
          <div className="space-y-3">
            {equipo.map((m) => (
              <div key={m.matricula_profesional} className="flex items-center gap-3 rounded-lg border border-slate-100 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                  {m.nombre.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">{m.nombre}</p>
                  <p className="text-xs text-slate-500">{m.especialidad} · Mat. {m.matricula_profesional}</p>
                </div>
                <RolBadge rol={m.rol} />
              </div>
            ))}
          </div>
        </Card>

        {/* Cuotas */}
        <div className="xl:col-span-2">
          <Card title="Cronograma de cuotas" subtitle="El médico supervisa el avance del pago">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <Th>N°</Th><Th>Total</Th><Th>Abonado</Th><Th>Vence</Th><Th>Estado</Th>
                </tr>
              </thead>
              <tbody>
                {cuotas.map((c) => (
                  <tr key={c.cuota_id} className={`border-b border-slate-50 ${c.estado === 'vencida' ? 'bg-red-50/50' : ''}`}>
                    <Td className="font-medium">{c.numero_cuota}</Td>
                    <Td>{formatBs(c.monto_total)}</Td>
                    <Td>{formatBs(c.monto_pagado)}</Td>
                    <Td>{formatDate(c.fecha_vencimiento)}</Td>
                    <Td><EstadoBadge estado={c.estado} /></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>
    </>
  );
}
