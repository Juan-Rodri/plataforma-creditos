import { getCatalogo } from '@/lib/queries';
import { formatBs } from '@/lib/format';
import { Card, PageTitle, Th, Td, Badge } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function CatalogoPage() {
  const catalogo = await getCatalogo();

  return (
    <>
      <PageTitle
        title="Catálogo de Cirugías"
        subtitle="Servicios quirúrgicos que la clínica ofrece a crédito"
      />

      <Card
        title={`${catalogo.length} servicios registrados`}
        subtitle="Gestión del catálogo (demo: solo lectura)"
      >
        <div className="mb-4">
          <button
            disabled
            title="Disponible en la versión final"
            className="cursor-not-allowed rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white opacity-60"
          >
            + Nueva cirugía de catálogo
          </button>
        </div>

        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <Th>Nombre</Th><Th>Descripción</Th><Th>Costo base</Th><Th>Veces realizada</Th><Th></Th>
            </tr>
          </thead>
          <tbody>
            {catalogo.map((c) => (
              <tr key={c.catalogo_cirugia_id} className="border-b border-slate-50 hover:bg-slate-50">
                <Td className="font-medium">{c.nombre}</Td>
                <Td className="max-w-xs whitespace-normal text-slate-500">{c.descripcion}</Td>
                <Td className="font-semibold">{formatBs(c.costo_base)}</Td>
                <Td>
                  <Badge tone={c.veces_realizada > 0 ? 'azul' : 'slate'}>
                    {c.veces_realizada} {c.veces_realizada === 1 ? 'vez' : 'veces'}
                  </Badge>
                </Td>
                <Td>
                  <button disabled title="Disponible en la versión final" className="cursor-not-allowed text-sm font-medium text-slate-400">
                    Editar
                  </button>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
