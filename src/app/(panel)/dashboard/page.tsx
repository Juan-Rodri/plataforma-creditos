import { getKpis, getCuotasVencidas, getPagosPendientes } from '@/lib/queries';
import { formatBs, formatDate, formatDateTime } from '@/lib/format';
import { StatCard, Card, PageTitle, EstadoBadge, Th, Td } from '@/components/ui';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const [kpis, vencidas, pendientes] = await Promise.all([
    getKpis(),
    getCuotasVencidas(),
    getPagosPendientes(),
  ]);

  return (
    <>
      <PageTitle title="Dashboard" subtitle="Resumen financiero de la clínica" />

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Cartera pendiente" value={formatBs(kpis.cartera_pendiente)} tone="sky" hint="saldo por cobrar" />
        <StatCard label="Cobrado este mes" value={formatBs(kpis.cobrado_mes)} tone="emerald" />
        <StatCard label="Cuotas vencidas" value={kpis.cuotas_vencidas} tone="red" hint="requieren gestión" />
        <StatCard label="Planes activos" value={kpis.planes_activos} tone="violet" />
        <StatCard label="Pagos por confirmar" value={kpis.pagos_por_confirmar} tone="amber" hint="comprobantes WhatsApp" />
        <StatCard label="Cirugías programadas" value={kpis.cirugias_programadas} tone="slate" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Cuotas vencidas */}
        <Card title="⚠️ Cuotas vencidas" subtitle="Gestión inmediata de cobranza">
          {vencidas.length === 0 ? (
            <p className="text-sm text-slate-400">Sin cuotas vencidas 🎉</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <Th>Paciente</Th><Th>Cuota</Th><Th>Monto</Th><Th>Venció</Th><Th>Atraso</Th>
                </tr>
              </thead>
              <tbody>
                {vencidas.map((c) => (
                  <tr key={c.cuota_id} className="border-b border-slate-50 hover:bg-slate-50">
                    <Td className="font-medium">{c.paciente}</Td>
                    <Td>N° {c.numero_cuota}</Td>
                    <Td>{formatBs(c.monto_total)}</Td>
                    <Td>{formatDate(c.fecha_vencimiento)}</Td>
                    <Td><span className="font-semibold text-red-600">{c.dias_atraso} días</span></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <Link href="/cobranza" className="mt-3 inline-block text-sm font-medium text-emerald-600 hover:underline">
            Ir a cobranza →
          </Link>
        </Card>

        {/* Pagos por confirmar */}
        <Card title="📥 Pagos por confirmar" subtitle="Comprobantes recibidos por WhatsApp">
          {pendientes.length === 0 ? (
            <p className="text-sm text-slate-400">No hay pagos pendientes de confirmación</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <Th>Paciente</Th><Th>Monto</Th><Th>Método</Th><Th>Recibido</Th><Th>Estado</Th>
                </tr>
              </thead>
              <tbody>
                {pendientes.map((p) => (
                  <tr key={p.pago_id} className="border-b border-slate-50 hover:bg-slate-50">
                    <Td className="font-medium">{p.paciente}</Td>
                    <Td>{formatBs(p.monto)}</Td>
                    <Td>{p.metodo}</Td>
                    <Td>{formatDateTime(p.fecha_pago)}</Td>
                    <Td><EstadoBadge estado="pendiente_confirmacion" /></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </>
  );
}
