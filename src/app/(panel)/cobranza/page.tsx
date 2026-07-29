import { getCuotasVencidas, getCuotasPorVencer, getPagosPendientes } from '@/lib/queries';
import { formatBs, formatDate, formatDateTime } from '@/lib/format';
import { Card, PageTitle, EstadoBadge, Th, Td, Badge } from '@/components/ui';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

function BotonWhatsApp({ telefono }: { telefono: string }) {
  return (
    <a
      href={`https://wa.me/${telefono}`}
      target="_blank"
      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
    >
      💬 Recordar
    </a>
  );
}

export default async function CobranzaPage() {
  const [vencidas, porVencer, pendientes] = await Promise.all([
    getCuotasVencidas(),
    getCuotasPorVencer(),
    getPagosPendientes(),
  ]);

  const totalMora = vencidas.reduce((acc, c) => acc + (Number(c.monto_total) - Number(c.monto_pagado)), 0);

  return (
    <>
      <PageTitle title="Cobranza" subtitle="Panel de la oficina — gestión de cuotas y confirmación de pagos" />

      <div className="mb-6 grid gap-6 xl:grid-cols-5">
        {/* Cuotas vencidas */}
        <div className="xl:col-span-3">
          <Card
            title="🔴 Cuotas en mora"
            subtitle={`Total en mora: ${formatBs(totalMora)}`}
          >
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <Th>Paciente</Th><Th>Cuota</Th><Th>Faltante</Th><Th>Venció</Th><Th>Atraso</Th><Th></Th>
                </tr>
              </thead>
              <tbody>
                {vencidas.map((c) => (
                  <tr key={c.cuota_id} className="border-b border-slate-50 hover:bg-red-50/40">
                    <Td className="font-medium">
                      <Link href={`/pacientes/${c.paciente_id}`} className="hover:text-emerald-600 hover:underline">
                        {c.paciente}
                      </Link>
                    </Td>
                    <Td>N° {c.numero_cuota}</Td>
                    <Td className="font-semibold text-red-600">
                      {formatBs(Number(c.monto_total) - Number(c.monto_pagado))}
                    </Td>
                    <Td>{formatDate(c.fecha_vencimiento)}</Td>
                    <Td><Badge tone="rojo">{c.dias_atraso} días</Badge></Td>
                    <Td><BotonWhatsApp telefono={c.telefono} /></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        {/* Pagos por confirmar */}
        <div className="xl:col-span-2">
          <Card title="📥 Comprobantes por confirmar" subtitle="Enviados por WhatsApp">
            {pendientes.length === 0 ? (
              <p className="text-sm text-slate-400">Nada por confirmar</p>
            ) : (
              <div className="space-y-3">
                {pendientes.map((p) => (
                  <div key={p.pago_id} className="rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-slate-800">{p.paciente}</p>
                      <EstadoBadge estado="pendiente_confirmacion" />
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {formatBs(p.monto)} · {p.metodo} · {formatDateTime(p.fecha_pago)}
                    </p>
                    {p.comprobante_url && (
                      <p className="mt-1 text-xs text-slate-400">🖼️ {p.comprobante_url}</p>
                    )}
                    <div className="mt-3 flex gap-2">
                      <button className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                        ✓ Confirmar
                      </button>
                      <button className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-300">
                        Rechazar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Por vencer */}
      <Card title="🟡 Próximas a vencer (10 días)" subtitle="El bot envía recordatorios automáticos 3 días antes">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <Th>Paciente</Th><Th>Cuota</Th><Th>Monto</Th><Th>Abonado</Th><Th>Vence</Th><Th>Estado</Th><Th></Th>
            </tr>
          </thead>
          <tbody>
            {porVencer.map((c) => (
              <tr key={c.cuota_id} className="border-b border-slate-50 hover:bg-slate-50">
                <Td className="font-medium">
                  <Link href={`/pacientes/${c.paciente_id}`} className="hover:text-emerald-600 hover:underline">
                    {c.paciente}
                  </Link>
                </Td>
                <Td>N° {c.numero_cuota}</Td>
                <Td>{formatBs(c.monto_total)}</Td>
                <Td>{formatBs(c.monto_pagado)}</Td>
                <Td>{formatDate(c.fecha_vencimiento)}</Td>
                <Td><EstadoBadge estado={c.estado} /></Td>
                <Td><BotonWhatsApp telefono={c.telefono} /></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
