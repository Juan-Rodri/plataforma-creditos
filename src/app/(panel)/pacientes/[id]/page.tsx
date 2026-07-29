import { getPacienteDetalle } from '@/lib/queries';
import { formatBs, formatDate, formatDateTime } from '@/lib/format';
import { Card, PageTitle, EstadoBadge, Th, Td, Badge } from '@/components/ui';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function PacienteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { paciente, cirugias, cuotasPorPlan, pagosPorPlan } = await getPacienteDetalle(id);

  if (!paciente) notFound();

  const saldoTotal = cirugias.reduce(
    (acc, c) =>
      acc + (c.estado_plan && ['activo', 'en_mora'].includes(c.estado_plan)
        ? Number(c.saldo_pendiente ?? 0)
        : 0),
    0
  );

  return (
    <>
      <Link href="/pacientes" className="text-sm text-slate-500 hover:text-emerald-600">
        ← Volver a pacientes
      </Link>

      <div className="mt-2">
        <PageTitle
          title={`${paciente.nombre} ${paciente.paterno} ${paciente.materno ?? ''}`}
          subtitle={`CI ${paciente.documento_identidad} · WhatsApp ${paciente.telefono}`}
        />
      </div>

      {/* Ficha + resumen global */}
      <div className="mb-6 grid gap-6 xl:grid-cols-3">
        <Card title="Datos del paciente">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Nacimiento</dt><dd>{formatDate(paciente.fecha_nacimiento)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Dirección</dt><dd className="text-right">{paciente.direccion ?? '-'}</dd></div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Cuenta web</dt>
              <dd>{paciente.tiene_cuenta ? <Badge tone="verde">activa</Badge> : <Badge>solo bot WhatsApp</Badge>}</dd>
            </div>
          </dl>
        </Card>

        <div className="rounded-xl bg-gradient-to-br from-sky-600 to-sky-700 p-5 text-white shadow-sm xl:col-span-2">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm opacity-80">Cirugías</p>
              <p className="mt-1 text-3xl font-bold">{cirugias.length}</p>
            </div>
            <div>
              <p className="text-sm opacity-80">Saldo total</p>
              <p className="mt-1 text-3xl font-bold">{formatBs(saldoTotal)}</p>
            </div>
            <div>
              <p className="text-sm opacity-80">Planes</p>
              <p className="mt-1 text-3xl font-bold">
                {cirugias.filter((c) => c.plan_pago_id).length}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs opacity-70">
            Cada cirugía tiene su propio plan de pago independiente
          </p>
        </div>
      </div>

      {/* Una seccion por cirugia */}
      {cirugias.map((c) => {
        const cuotas = c.plan_pago_id ? cuotasPorPlan[c.plan_pago_id] ?? [] : [];
        const pagos = c.plan_pago_id ? pagosPorPlan[c.plan_pago_id] ?? [] : [];
        const pagadas = cuotas.filter((x) => x.estado === 'pagada').length;
        const progreso = cuotas.length ? Math.round((pagadas / cuotas.length) * 100) : 0;

        return (
          <section key={c.cirugia_id} className="mb-8">
            {/* Encabezado de la cirugia */}
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-bold text-slate-800">🩺 {c.cirugia_nombre}</h2>
              <EstadoBadge estado={c.estado_cirugia} />
              <span className="text-sm text-slate-400">{formatDate(c.fecha_programada)}</span>
            </div>

            {/* Resumen del plan de ESA cirugia */}
            {c.plan_pago_id ? (
              <>
                <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-white p-4 text-sm shadow-sm ring-1 ring-slate-200">
                  <Badge tone={c.tipo_plan === 'credito' ? 'violeta' : 'azul'}>{c.tipo_plan}</Badge>
                  <span>Financiado: <strong>{formatBs(c.monto_financiado)}</strong></span>
                  <span>Tasa: <strong>{c.tasa_interes_mensual}%</strong></span>
                  <span>Saldo: <strong className="text-sky-600">{formatBs(c.saldo_pendiente)}</strong></span>
                  <span className="flex items-center gap-2">
                    Progreso:
                    <span className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                      <span className="block h-full bg-emerald-500" style={{ width: `${progreso}%` }} />
                    </span>
                    <strong>{pagadas}/{c.numero_cuotas}</strong>
                  </span>
                  <EstadoBadge estado={c.estado_plan} />
                </div>

                <div className="grid gap-6 xl:grid-cols-2">
                  {/* Cuotas de este plan */}
                  <Card title="Plan de cuotas">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-100">
                          <Th>N°</Th><Th>Capital</Th><Th>Interés</Th><Th>Total</Th><Th>Abonado</Th><Th>Vence</Th><Th>Estado</Th>
                        </tr>
                      </thead>
                      <tbody>
                        {cuotas.map((q) => (
                          <tr key={q.cuota_id} className={`border-b border-slate-50 ${q.estado === 'vencida' ? 'bg-red-50/50' : 'hover:bg-slate-50'}`}>
                            <Td className="font-medium">{q.numero_cuota}</Td>
                            <Td>{formatBs(q.monto_capital)}</Td>
                            <Td>{formatBs(q.monto_interes)}</Td>
                            <Td className="font-medium">{formatBs(q.monto_total)}</Td>
                            <Td>{formatBs(q.monto_pagado)}</Td>
                            <Td>{formatDate(q.fecha_vencimiento)}</Td>
                            <Td><EstadoBadge estado={q.estado} /></Td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Card>

                  {/* Pagos de este plan */}
                  <Card title="Historial de pagos">
                    {pagos.length === 0 ? (
                      <p className="text-sm text-slate-400">Aún sin pagos registrados</p>
                    ) : (
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-slate-100">
                            <Th>Fecha</Th><Th>Monto</Th><Th>Tipo</Th><Th>Método</Th><Th>Estado</Th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagos.map((p) => (
                            <tr key={p.pago_id} className="border-b border-slate-50 hover:bg-slate-50">
                              <Td>{formatDateTime(p.fecha_pago)}</Td>
                              <Td className="font-semibold">{formatBs(p.monto)}</Td>
                              <Td>
                                {p.tipo === 'amortizacion_capital' ? (
                                  <Badge tone="violeta">
                                    amortización · {p.modalidad_amortizacion === 'reducir_plazo' ? 'reduce plazo' : 'reduce cuota'}
                                  </Badge>
                                ) : (
                                  <span>cuota N° {p.numero_cuota}</span>
                                )}
                              </Td>
                              <Td>{p.metodo}</Td>
                              <Td><EstadoBadge estado={p.estado} /></Td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </Card>
                </div>
              </>
            ) : (
              <p className="rounded-xl bg-white p-4 text-sm text-slate-400 shadow-sm ring-1 ring-slate-200">
                Esta cirugía aún no tiene plan de pago registrado.
              </p>
            )}
          </section>
        );
      })}
    </>
  );
}
