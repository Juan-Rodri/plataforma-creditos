import { getConversaciones, getMensajes, getEnvios } from '@/lib/queries';
import { formatDateTime } from '@/lib/format';
import { PageTitle, Badge, Card, EstadoBadge, Th, Td } from '@/components/ui';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function BotPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const [conversaciones, envios] = await Promise.all([getConversaciones(), getEnvios()]);
  const seleccionada = id ?? conversaciones[0]?.conversacion_bot_id;
  const mensajes = seleccionada ? await getMensajes(seleccionada) : [];
  const convActual = conversaciones.find((c) => c.conversacion_bot_id === seleccionada);

  return (
    <>
      <PageTitle title="Bot WhatsApp" subtitle="Conversaciones reales registradas en la plataforma" />

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Lista de conversaciones */}
        <div className="space-y-3">
          {conversaciones.map((c) => {
            const activa = c.conversacion_bot_id === seleccionada;
            return (
              <Link
                key={c.conversacion_bot_id}
                href={`/bot?id=${c.conversacion_bot_id}`}
                className={`block rounded-xl p-4 shadow-sm ring-1 transition ${
                  activa ? 'bg-emerald-50 ring-emerald-300' : 'bg-white ring-slate-200 hover:ring-emerald-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-medium text-slate-800">{c.paciente}</p>
                  {c.activa ? <Badge tone="verde">activa</Badge> : <Badge>cerrada</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  {c.telefono} · {c.total_mensajes} mensajes
                </p>
                <p className="mt-1 text-xs text-slate-400">{formatDateTime(c.ultima_interaccion)}</p>
              </Link>
            );
          })}
        </div>

        {/* Chat estilo WhatsApp */}
        <div className="xl:col-span-2">
          <div className="overflow-hidden rounded-xl shadow-sm ring-1 ring-slate-200">
            {/* Header del chat */}
            <div className="flex items-center gap-3 bg-slate-800 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 font-bold text-white">
                {convActual?.paciente?.charAt(0) ?? '?'}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{convActual?.paciente ?? 'Conversación'}</p>
                <p className="text-xs text-slate-300">{convActual?.telefono}</p>
              </div>
            </div>

            {/* Mensajes */}
            <div
              className="space-y-2 p-4"
              style={{ backgroundColor: '#ece5dd', minHeight: 400 }}
            >
              {mensajes.map((m) => {
                const esBot = m.direccion === 'saliente';
                return (
                  <div key={m.mensaje_bot_id} className={`flex ${esBot ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[75%] rounded-lg px-3 py-2 text-sm shadow ${
                        esBot ? 'bg-[#d9fdd3]' : 'bg-white'
                      }`}
                    >
                      {m.tipo_mensaje === 'imagen' ? (
                        <div>
                          <div className="flex h-32 w-48 items-center justify-center rounded bg-slate-200 text-3xl">
                            🧾
                          </div>
                          <p className="mt-1 text-xs italic text-slate-500">📎 comprobante.jpg</p>
                        </div>
                      ) : (
                        <p className="whitespace-pre-line text-slate-800">{m.contenido}</p>
                      )}
                      <p className="mt-1 text-right text-[10px] text-slate-400">
                        {formatDateTime(m.timestamp)} {esBot && '✓✓'}
                      </p>
                      {m.intent_detectado && (
                        <p className="mt-1">
                          <Badge tone="violeta">intent: {m.intent_detectado}</Badge>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input mock */}
            <div className="flex items-center gap-2 bg-slate-100 px-4 py-3">
              <input
                disabled
                placeholder="Escribe un mensaje (demo)"
                className="flex-1 rounded-full bg-white px-4 py-2 text-sm outline-none"
              />
              <button className="rounded-full bg-emerald-600 px-4 py-2 text-sm text-white">➤</button>
            </div>
          </div>
        </div>
      </div>

      {/* Log de recordatorios automaticos */}
      <div className="mt-6">
        <Card
          title="📨 Recordatorios automáticos enviados"
          subtitle="El cron diario revisa vencimientos y envía las plantillas por la API de Meta"
        >
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <Th>Fecha</Th><Th>Paciente</Th><Th>Plantilla</Th><Th>Mensaje</Th><Th>Estado</Th>
              </tr>
            </thead>
            <tbody>
              {envios.map((e) => (
                <tr key={e.envio_whatsapp_id} className="border-b border-slate-50 hover:bg-slate-50">
                  <Td>{formatDateTime(e.fecha_envio)}</Td>
                  <Td className="font-medium">{e.paciente}</Td>
                  <Td><Badge tone="violeta">{e.plantilla}</Badge></Td>
                  <Td className="max-w-md truncate whitespace-normal text-slate-500">{e.mensaje_final}</Td>
                  <Td><EstadoBadge estado={e.estado} /></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </>
  );
}
