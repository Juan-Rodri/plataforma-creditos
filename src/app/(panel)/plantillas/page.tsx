import { getPlantillas } from '@/lib/queries';
import { PageTitle, Badge } from '@/components/ui';

export const dynamic = 'force-dynamic';

const TIPO_TONE: Record<string, string> = {
  recordatorio_3_dias: 'azul',
  recordatorio_vencimiento: 'amarillo',
  aviso_mora: 'rojo',
  bienvenida: 'verde',
  confirmacion_pago: 'violeta',
};

// Vista previa con valores de ejemplo (como la recibiria el paciente)
function preview(contenido: string): string {
  return contenido
    .replaceAll('{nombre}', 'María')
    .replaceAll('{monto}', '1.113,27')
    .replaceAll('{numero_cuota}', '3')
    .replaceAll('{numero_cuotas}', '10')
    .replaceAll('{fecha_vencimiento}', '10/08/2026');
}

// Resalta las {variables} dentro de la plantilla
function conVariablesResaltadas(contenido: string) {
  const partes = contenido.split(/(\{[a-z_]+\})/g);
  return partes.map((p, i) =>
    p.startsWith('{') ? (
      <mark key={i} className="rounded bg-amber-100 px-0.5 font-mono text-amber-700">{p}</mark>
    ) : (
      <span key={i}>{p}</span>
    )
  );
}

export default async function PlantillasPage() {
  const plantillas = await getPlantillas();

  return (
    <>
      <PageTitle
        title="Plantillas de WhatsApp"
        subtitle="Mensajes pre-aprobados por Meta para recordatorios automáticos"
      />

      <div className="mb-4">
        <button
          disabled
          title="Disponible en la versión final"
          className="cursor-not-allowed rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white opacity-60"
        >
          + Nueva plantilla
        </button>
        <p className="mt-2 text-xs text-slate-400">
          ℹ️ Meta exige que los mensajes iniciados por el negocio usen plantillas aprobadas.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {plantillas.map((p) => (
          <div key={p.plantilla_mensaje_id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-slate-800">{p.nombre}</p>
              <Badge tone={TIPO_TONE[p.tipo] ?? 'slate'}>{p.tipo.replaceAll('_', ' ')}</Badge>
            </div>

            {/* Plantilla con variables */}
            <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
              {conVariablesResaltadas(p.contenido)}
            </div>

            {/* Vista previa */}
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Vista previa (como la recibe el paciente)
            </p>
            <div className="mt-1 flex justify-start">
              <div className="max-w-[85%] rounded-lg bg-[#d9fdd3] px-3 py-2 text-sm text-slate-800 shadow">
                {preview(p.contenido)}
                <p className="mt-1 text-right text-[10px] text-slate-400">09:00 ✓✓</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
