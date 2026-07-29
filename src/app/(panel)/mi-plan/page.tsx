import { cookies } from 'next/headers';
import { getPacienteDetalle } from '@/lib/queries';
import { formatBs, formatDate, formatDateTime } from '@/lib/format';
import { Card, EstadoBadge, Th, Td, Badge } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function MiPlanPage() {
  const store = await cookies();
  const pacienteId = store.get('demo_paciente_id')?.value
    ?? 'bbbbbbbb-0000-0000-0000-000000000001';

  const { paciente, cirugias, cuotasPorPlan, pagosPorPlan } = await getPacienteDetalle(pacienteId);

  if (!paciente) {
    return <p className="text-slate-500">No se encontró información del paciente.</p>;
  }

  // ---- Resumen GLOBAL de todas las cirugias/planes ----
  const saldoTotal = cirugias.reduce(
    (acc, c) =>
      acc + (c.estado_plan && ['activo', 'en_mora'].includes(c.estado_plan)
        ? Number(c.saldo_pendiente ?? 0)
        : 0),
    0
  );

  const todasLasCuotas = cirugias.flatMap((c) =>
    (c.plan_pago_id ? cuotasPorPlan[c.plan_pago_id] ?? [] : []).map((q) => ({
      ...q,
      cirugia: c.cirugia_nombre,
    }))
  );

  const proxima = todasLasCuotas
    .filter((q) => ['pendiente', 'parcial', 'vencida'].includes(q.estado))
    .sort(
      (a, b) =>
        new Date(a.fecha_vencimiento).getTime() - new Date(b.fecha_vencimiento).getTime()
    )[0];

  const totalCuotas = todasLasCuotas.length;
  const cuotasPagadas = todasLasCuotas.filter((q) => q.estado === 'pagada').length;
  const progresoGlobal = totalCuotas ? Math.round((cuotasPagadas / totalCuotas) * 100) : 0;

  const todosLosPagos = cirugias.flatMap((c) =>
    (c.plan_pago_id ? pagosPorPlan[c.plan_pago_id] ?? [] : []).map((p) => ({
      ...p,
      cirugia: c.cirugia_nombre,
    }))
  );

  return (
    <>
      {/* Saludo */}
      <div className="mb-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white shadow-lg">
        <p className="text-sm opacity-80">Bienvenido/a de nuevo</p>
        <h1 className="text-2xl font-bold">Hola, {paciente.nombre} 👋</h1>
        <p className="mt-1 text-sm opacity-90">
          Tienes {cirugias.length} {cirugias.length === 1 ? 'cirugía registrada' : 'cirugías registradas'} — cada una con su plan de pago
        </p>
      </div>

      {/* KPIs globales */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">Saldo total pendiente</p>
          <p className="mt-1 text-3xl font-bold text-sky-600">{formatBs(saldoTotal)}</p>
          <p className="mt-1 text-xs text-slate-400">sumando todos tus planes</p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">Tu próxima cuota</p>
          {proxima ? (
            <>
              <p className="mt-1 text-3xl font-bold text-slate-800">{formatBs(proxima.monto_total)}</p>
              <p className="mt-1 text-xs text-slate-400">
                de <strong>{proxima.cirugia}</strong> · vence {formatDate(proxima.fecha_vencimiento)}
              </p>
              {Number(proxima.monto_pagado) > 0 && (
                <p className="mt-1 text-xs font-medium text-amber-600">
                  Ya abonaste {formatBs(proxima.monto_pagado)} — faltan{' '}
                  {formatBs(Number(proxima.monto_total) - Number(proxima.monto_pagado))}
                </p>
              )}
            </>
          ) : (
            <p className="mt-1 text-xl font-bold text-emerald-600">¡Todo pagado! 🎉</p>
          )}
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">Progreso general</p>
          <p className="mt-1 text-3xl font-bold text-emerald-600">{progresoGlobal}%</p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${progresoGlobal}%` }} />
          </div>
          <p className="mt-1 text-xs text-slate-400">{cuotasPagadas} de {totalCuotas} cuotas</p>
        </div>
      </div>

      {/* Banner bot */}
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <span className="text-2xl">💬</span>
        <p className="text-sm text-emerald-800">
          <strong>Tip:</strong> también puedes consultar tu deuda por WhatsApp escribiendo
          <strong> MENU</strong> — el bot te muestra el detalle de cada cirugía por separado.
        </p>
      </div>

      {/* Una tarjeta por cirugia */}
      <h2 className="mb-3 text-lg font-bold text-slate-800">Mis cirugías</h2>
      <div className="mb-6 space-y-4">
        {cirugias.map((c) => {
          const cuotas = c.plan_pago_id ? cuotasPorPlan[c.plan_pago_id] ?? [] : [];
          const pagadas = cuotas.filter((q) => q.estado === 'pagada').length;
          const progreso = cuotas.length ? Math.round((pagadas / cuotas.length) * 100) : 0;

          return (
            <div key={c.cirugia_id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-800">🩺 {c.cirugia_nombre}</p>
                  <p className="text-xs text-slate-400">
                    {formatDate(c.fecha_programada)} · {c.estado_cirugia}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  {c.tipo_plan && <Badge tone={c.tipo_plan === 'credito' ? 'violeta' : 'azul'}>{c.tipo_plan}</Badge>}
                  <span className="text-slate-500">
                    Saldo: <strong className="text-sky-600">{formatBs(c.saldo_pendiente)}</strong>
                  </span>
                  <EstadoBadge estado={c.estado_plan} />
                </div>
              </div>

              {c.plan_pago_id && (
                <>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <span className="block h-full bg-emerald-500" style={{ width: `${progreso}%` }} />
                    </span>
                    <span className="text-xs text-slate-500">{pagadas}/{c.numero_cuotas} cuotas</span>
                  </div>

                  {/* Cuotas de esta cirugia */}
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-100">
                          <Th>N°</Th><Th>Total</Th><Th>Abonado</Th><Th>Vence</Th><Th>Estado</Th>
                        </tr>
                      </thead>
                      <tbody>
                        {cuotas.map((q) => (
                          <tr key={q.cuota_id} className={`border-b border-slate-50 ${q.estado === 'vencida' ? 'bg-red-50/50' : ''}`}>
                            <Td className="font-medium">{q.numero_cuota}</Td>
                            <Td>{formatBs(q.monto_total)}</Td>
                            <Td>{formatBs(q.monto_pagado)}</Td>
                            <Td>{formatDate(q.fecha_vencimiento)}</Td>
                            <Td><EstadoBadge estado={q.estado} /></Td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Historial consolidado de pagos */}
      <Card title="Mis pagos" subtitle="Historial de todas tus cirugías">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <Th>Fecha</Th><Th>Monto</Th><Th>Cirugía</Th><Th>Concepto</Th><Th>Estado</Th>
            </tr>
          </thead>
          <tbody>
            {todosLosPagos.map((p) => (
              <tr key={p.pago_id} className="border-b border-slate-50">
                <Td>{formatDateTime(p.fecha_pago)}</Td>
                <Td className="font-semibold">{formatBs(p.monto)}</Td>
                <Td className="text-slate-500">{p.cirugia}</Td>
                <Td>
                  {p.tipo === 'amortizacion_capital' ? (
                    <Badge tone="violeta">
                      amortización · {p.modalidad_amortizacion === 'reducir_plazo' ? 'reduce plazo' : 'reduce cuota'}
                    </Badge>
                  ) : (
                    <span>cuota N° {p.numero_cuota}</span>
                  )}
                </Td>
                <Td><EstadoBadge estado={p.estado} /></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
