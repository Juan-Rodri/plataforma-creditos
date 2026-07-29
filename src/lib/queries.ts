import { pool } from './db';

// ============================================================================
// TIPOS
// ============================================================================
export interface Kpis {
  cartera_pendiente: string;
  cobrado_mes: string;
  cuotas_vencidas: number;
  planes_activos: number;
  pagos_por_confirmar: number;
  cirugias_programadas: number;
}

export interface CuotaCobranza {
  cuota_id: string;
  numero_cuota: number;
  monto_total: string;
  monto_pagado: string;
  fecha_vencimiento: string;
  estado: string;
  paciente: string;
  paciente_id: string;
  telefono: string;
  dias_atraso: number | null;
}

export interface PagoPendiente {
  pago_id: string;
  monto: string;
  tipo: string;
  fecha_pago: string;
  comprobante_url: string | null;
  metodo: string;
  paciente: string;
}

export interface PacienteResumen {
  paciente_id: string;
  nombre: string;
  paterno: string;
  materno: string | null;
  telefono: string;
  documento_identidad: string;
  tiene_cuenta: boolean;
  total_cirugias: number;
  cirugias: string | null;
  saldo_total: string;
  estado_plan: string | null;
}

export interface PacienteDetalle {
  paciente_id: string;
  nombre: string;
  paterno: string;
  materno: string | null;
  telefono: string;
  documento_identidad: string;
  fecha_nacimiento: string | null;
  direccion: string | null;
  tiene_cuenta: boolean;
}

export interface PlanDetalle {
  plan_pago_id: string;
  tipo_plan: string;
  monto_financiado: string;
  tasa_interes_mensual: string;
  numero_cuotas: number;
  saldo_pendiente: string;
  estado: string;
  fecha_inicio: string;
  cirugia: string;
  fecha_programada: string;
  estado_cirugia: string;
}

export interface CuotaDetalle {
  cuota_id: string;
  numero_cuota: number;
  monto_capital: string;
  monto_interes: string;
  monto_total: string;
  monto_pagado: string;
  fecha_vencimiento: string;
  estado: string;
}

export interface PagoDetalle {
  pago_id: string;
  monto: string;
  tipo: string;
  modalidad_amortizacion: string | null;
  fecha_pago: string;
  estado: string;
  metodo: string;
  numero_cuota: number | null;
  registrado_por: string;
}

export interface CirugiaMedica {
  cirugia_id: string;
  fecha_programada: string;
  costo_total: string;
  estado: string;
  cirugia_nombre: string;
  paciente: string;
  estado_plan: string | null;
  saldo_pendiente: string | null;
  medicos: string | null;
  mi_rol: string | null;
}

export interface ConversacionResumen {
  conversacion_bot_id: string;
  paciente: string;
  telefono: string;
  estado_conversacion: string;
  ultima_interaccion: string;
  activa: boolean;
  total_mensajes: number;
}

export interface MensajeBot {
  mensaje_bot_id: string;
  direccion: string;
  tipo_mensaje: string;
  contenido: string | null;
  media_url: string | null;
  intent_detectado: string | null;
  timestamp: string;
}

export interface CatalogoItem {
  catalogo_cirugia_id: string;
  nombre: string;
  descripcion: string | null;
  costo_base: string;
  veces_realizada: number;
}

export interface PlantillaItem {
  plantilla_mensaje_id: string;
  nombre: string;
  tipo: string;
  contenido: string;
}

export interface EnvioItem {
  envio_whatsapp_id: string;
  paciente: string;
  plantilla: string;
  mensaje_final: string;
  estado: string;
  fecha_envio: string;
}

export interface CirugiaDetalle {
  cirugia_id: string;
  fecha_programada: string;
  costo_total: string;
  estado: string;
  observaciones: string | null;
  cirugia_nombre: string;
  cirugia_descripcion: string | null;
  paciente_id: string;
  paciente: string;
  telefono: string;
  documento_identidad: string;
  fecha_nacimiento: string | null;
}

export interface EquipoMedico {
  nombre: string;
  especialidad: string;
  matricula_profesional: string;
  rol: string;
}

// ============================================================================
// QUERIES (solo lectura - demo)
// ============================================================================
export async function getKpis(): Promise<Kpis> {
  const { rows } = await pool.query<Kpis>(`
    SELECT
      (SELECT COALESCE(SUM(saldo_pendiente),0) FROM plan_pago WHERE estado IN ('activo','en_mora')) AS cartera_pendiente,
      (SELECT COALESCE(SUM(monto),0) FROM pago WHERE estado='confirmado'
         AND fecha_pago >= date_trunc('month', CURRENT_DATE)) AS cobrado_mes,
      (SELECT COUNT(*)::int FROM cuota WHERE estado='vencida') AS cuotas_vencidas,
      (SELECT COUNT(*)::int FROM plan_pago WHERE estado IN ('activo','en_mora')) AS planes_activos,
      (SELECT COUNT(*)::int FROM pago WHERE estado='pendiente_confirmacion') AS pagos_por_confirmar,
      (SELECT COUNT(*)::int FROM cirugia WHERE estado='programada') AS cirugias_programadas
  `);
  return rows[0];
}

export async function getCuotasVencidas(): Promise<CuotaCobranza[]> {
  const { rows } = await pool.query<CuotaCobranza>(`
    SELECT c.cuota_id, c.numero_cuota, c.monto_total, c.monto_pagado,
           c.fecha_vencimiento, c.estado,
           p.nombre || ' ' || p.paterno AS paciente, p.paciente_id, p.telefono,
           (CURRENT_DATE - c.fecha_vencimiento)::int AS dias_atraso
    FROM cuota c
    JOIN plan_pago pp ON pp.plan_pago_id = c.plan_pago_id
    JOIN cirugia ci    ON ci.cirugia_id   = pp.cirugia_id
    JOIN paciente p    ON p.paciente_id   = ci.paciente_id
    WHERE c.estado = 'vencida'
    ORDER BY c.fecha_vencimiento
  `);
  return rows;
}

export async function getCuotasPorVencer(): Promise<CuotaCobranza[]> {
  const { rows } = await pool.query<CuotaCobranza>(`
    SELECT c.cuota_id, c.numero_cuota, c.monto_total, c.monto_pagado,
           c.fecha_vencimiento, c.estado,
           p.nombre || ' ' || p.paterno AS paciente, p.paciente_id, p.telefono,
           NULL::int AS dias_atraso
    FROM cuota c
    JOIN plan_pago pp ON pp.plan_pago_id = c.plan_pago_id
    JOIN cirugia ci    ON ci.cirugia_id   = pp.cirugia_id
    JOIN paciente p    ON p.paciente_id   = ci.paciente_id
    WHERE c.estado IN ('pendiente','parcial')
      AND c.fecha_vencimiento <= CURRENT_DATE + INTERVAL '10 days'
    ORDER BY c.fecha_vencimiento
  `);
  return rows;
}

export async function getPagosPendientes(): Promise<PagoPendiente[]> {
  const { rows } = await pool.query<PagoPendiente>(`
    SELECT pg.pago_id, pg.monto, pg.tipo, pg.fecha_pago, pg.comprobante_url,
           mp.metodo, p.nombre || ' ' || p.paterno AS paciente
    FROM pago pg
    JOIN plan_pago pp  ON pp.plan_pago_id   = pg.plan_pago_id
    JOIN cirugia ci    ON ci.cirugia_id     = pp.cirugia_id
    JOIN paciente p    ON p.paciente_id     = ci.paciente_id
    JOIN metodo_pago mp ON mp.metodo_pago_id = pg.metodo_pago_id
    WHERE pg.estado = 'pendiente_confirmacion'
    ORDER BY pg.fecha_pago DESC
  `);
  return rows;
}

export interface CirugiaConPlan {
  cirugia_id: string;
  cirugia_nombre: string;
  fecha_programada: string;
  costo_total: string;
  estado_cirugia: string;
  plan_pago_id: string | null;
  tipo_plan: string | null;
  monto_financiado: string | null;
  tasa_interes_mensual: string | null;
  numero_cuotas: number | null;
  saldo_pendiente: string | null;
  estado_plan: string | null;
  fecha_inicio: string | null;
}

export async function getPacientes(): Promise<PacienteResumen[]> {
  // Un paciente puede tener N cirugias -> se AGREGA por paciente
  const { rows } = await pool.query<PacienteResumen>(`
    SELECT p.paciente_id, p.nombre, p.paterno, p.materno, p.telefono,
           p.documento_identidad, (p.usuario_id IS NOT NULL) AS tiene_cuenta,
           COUNT(DISTINCT ci.cirugia_id)::int AS total_cirugias,
           string_agg(DISTINCT cc.nombre, ', ') AS cirugias,
           COALESCE(SUM(pp.saldo_pendiente)
                    FILTER (WHERE pp.estado IN ('activo','en_mora')), 0) AS saldo_total,
           CASE
             WHEN BOOL_OR(pp.estado = 'en_mora') THEN 'en_mora'
             WHEN BOOL_OR(pp.estado = 'activo')  THEN 'activo'
             WHEN COUNT(pp.plan_pago_id) > 0     THEN 'completado'
             ELSE NULL
           END AS estado_plan
    FROM paciente p
    LEFT JOIN cirugia ci          ON ci.paciente_id = p.paciente_id
    LEFT JOIN plan_pago pp        ON pp.cirugia_id  = ci.cirugia_id
    LEFT JOIN catalogo_cirugia cc ON cc.catalogo_cirugia_id = ci.catalogo_cirugia_id
    GROUP BY p.paciente_id
    ORDER BY p.paterno
  `);
  return rows;
}

export async function getPacienteDetalle(id: string) {
  const paciente = await pool.query<PacienteDetalle>(`
    SELECT paciente_id, nombre, paterno, materno, telefono, documento_identidad,
           fecha_nacimiento, direccion, (usuario_id IS NOT NULL) AS tiene_cuenta
    FROM paciente WHERE paciente_id = $1
  `, [id]);

  // TODAS las cirugias del paciente, cada una con su plan (1 cirugia : 1 plan)
  const cirugias = await pool.query<CirugiaConPlan>(`
    SELECT ci.cirugia_id, cc.nombre AS cirugia_nombre, ci.fecha_programada,
           ci.costo_total, ci.estado AS estado_cirugia,
           pp.plan_pago_id, pp.tipo_plan, pp.monto_financiado, pp.tasa_interes_mensual,
           pp.numero_cuotas, pp.saldo_pendiente, pp.estado AS estado_plan, pp.fecha_inicio
    FROM cirugia ci
    JOIN catalogo_cirugia cc ON cc.catalogo_cirugia_id = ci.catalogo_cirugia_id
    LEFT JOIN plan_pago pp   ON pp.cirugia_id = ci.cirugia_id
    WHERE ci.paciente_id = $1
    ORDER BY ci.fecha_programada DESC
  `, [id]);

  // Cuotas y pagos de CADA plan (clave = plan_pago_id)
  const planes = cirugias.rows.filter((c) => c.plan_pago_id !== null);

  const cuotasEntries = await Promise.all(
    planes.map(async (p) => {
      const r = await pool.query<CuotaDetalle>(`
        SELECT cuota_id, numero_cuota, monto_capital, monto_interes, monto_total,
               monto_pagado, fecha_vencimiento, estado
        FROM cuota WHERE plan_pago_id = $1 ORDER BY numero_cuota
      `, [p.plan_pago_id]);
      return [p.plan_pago_id as string, r.rows] as const;
    })
  );

  const pagosEntries = await Promise.all(
    planes.map(async (p) => {
      const r = await pool.query<PagoDetalle>(`
        SELECT pg.pago_id, pg.monto, pg.tipo, pg.modalidad_amortizacion, pg.fecha_pago, pg.estado,
               mp.metodo, c.numero_cuota, u.nombre AS registrado_por
        FROM pago pg
        JOIN metodo_pago mp ON mp.metodo_pago_id = pg.metodo_pago_id
        JOIN usuario u       ON u.usuario_id = pg.oficina_usuario_id
        LEFT JOIN cuota c    ON c.cuota_id = pg.cuota_id
        WHERE pg.plan_pago_id = $1
        ORDER BY pg.fecha_pago DESC
      `, [p.plan_pago_id]);
      return [p.plan_pago_id as string, r.rows] as const;
    })
  );

  return {
    paciente: paciente.rows[0] ?? null,
    cirugias: cirugias.rows,
    cuotasPorPlan: Object.fromEntries(cuotasEntries) as Record<string, CuotaDetalle[]>,
    pagosPorPlan: Object.fromEntries(pagosEntries) as Record<string, PagoDetalle[]>,
  };
}

export async function getCirugias(medicoId?: string): Promise<CirugiaMedica[]> {
  // Si llega medicoId (rol medico): solo ve las cirugias donde participa
  // y ademas sabe QUE ROL tuvo en cada una (principal vs colaborador)
  const filtro = medicoId
    ? `WHERE EXISTS (SELECT 1 FROM cirugia_medica x
                     WHERE x.cirugia_id = ci.cirugia_id AND x.medico_id = $1)`
    : '';

  const miRol = medicoId
    ? `(SELECT x.rol FROM cirugia_medica x
        WHERE x.cirugia_id = ci.cirugia_id AND x.medico_id = $1) AS mi_rol`
    : `NULL AS mi_rol`;

  const { rows } = await pool.query<CirugiaMedica>(`
    SELECT ci.cirugia_id, ci.fecha_programada, ci.costo_total, ci.estado,
           cc.nombre AS cirugia_nombre,
           p.nombre || ' ' || p.paterno AS paciente,
           pp.estado AS estado_plan, pp.saldo_pendiente,
           string_agg(u.nombre || ' (' || cm.rol || ')', ', ' ORDER BY cm.rol, u.nombre) AS medicos,
           ${miRol}
    FROM cirugia ci
    JOIN catalogo_cirugia cc ON cc.catalogo_cirugia_id = ci.catalogo_cirugia_id
    JOIN paciente p          ON p.paciente_id = ci.paciente_id
    LEFT JOIN plan_pago pp   ON pp.cirugia_id = ci.cirugia_id
    LEFT JOIN cirugia_medica cm ON cm.cirugia_id = ci.cirugia_id
    LEFT JOIN medico m       ON m.medico_id = cm.medico_id
    LEFT JOIN usuario u      ON u.usuario_id = m.usuario_id
    ${filtro}
    GROUP BY ci.cirugia_id, cc.nombre, p.nombre, p.paterno, pp.estado, pp.saldo_pendiente
    ORDER BY ci.fecha_programada DESC
  `, medicoId ? [medicoId] : []);
  return rows;
}

export async function getConversaciones(): Promise<ConversacionResumen[]> {
  const { rows } = await pool.query<ConversacionResumen>(`
    SELECT cb.conversacion_bot_id, p.nombre || ' ' || p.paterno AS paciente,
           cb.telefono, cb.estado_conversacion, cb.ultima_interaccion, cb.activa,
           COUNT(mb.mensaje_bot_id)::int AS total_mensajes
    FROM conversacion_bot cb
    JOIN paciente p ON p.paciente_id = cb.paciente_id
    LEFT JOIN mensaje_bot mb ON mb.conversacion_id = cb.conversacion_bot_id
    GROUP BY cb.conversacion_bot_id, p.nombre, p.paterno
    ORDER BY cb.ultima_interaccion DESC
  `);
  return rows;
}

export async function getMensajes(conversacionId: string): Promise<MensajeBot[]> {
  const { rows } = await pool.query<MensajeBot>(`
    SELECT mensaje_bot_id, direccion, tipo_mensaje, contenido, media_url,
           intent_detectado, timestamp
    FROM mensaje_bot
    WHERE conversacion_id = $1
    ORDER BY timestamp
  `, [conversacionId]);
  return rows;
}

export async function getCatalogo(): Promise<CatalogoItem[]> {
  const { rows } = await pool.query<CatalogoItem>(`
    SELECT cc.catalogo_cirugia_id, cc.nombre, cc.descripcion, cc.costo_base,
           COUNT(ci.cirugia_id)::int AS veces_realizada
    FROM catalogo_cirugia cc
    LEFT JOIN cirugia ci ON ci.catalogo_cirugia_id = cc.catalogo_cirugia_id
    GROUP BY cc.catalogo_cirugia_id
    ORDER BY cc.nombre
  `);
  return rows;
}

export async function getPlantillas(): Promise<PlantillaItem[]> {
  const { rows } = await pool.query<PlantillaItem>(`
    SELECT plantilla_mensaje_id, nombre, tipo, contenido
    FROM plantilla_mensaje ORDER BY nombre
  `);
  return rows;
}

export async function getEnvios(): Promise<EnvioItem[]> {
  const { rows } = await pool.query<EnvioItem>(`
    SELECT e.envio_whatsapp_id, p.nombre || ' ' || p.paterno AS paciente,
           pm.nombre AS plantilla, e.mensaje_final, e.estado, e.fecha_envio
    FROM envio_whatsapp e
    JOIN paciente p           ON p.paciente_id = e.paciente_id
    JOIN plantilla_mensaje pm ON pm.plantilla_mensaje_id = e.plantilla_id
    ORDER BY e.fecha_envio DESC
  `);
  return rows;
}

export async function getCirugiaDetalle(id: string) {
  const cirugia = await pool.query<CirugiaDetalle>(`
    SELECT ci.cirugia_id, ci.fecha_programada, ci.costo_total, ci.estado, ci.observaciones,
           cc.nombre AS cirugia_nombre, cc.descripcion AS cirugia_descripcion,
           p.paciente_id,
           p.nombre || ' ' || p.paterno || ' ' || COALESCE(p.materno, '') AS paciente,
           p.telefono, p.documento_identidad, p.fecha_nacimiento
    FROM cirugia ci
    JOIN catalogo_cirugia cc ON cc.catalogo_cirugia_id = ci.catalogo_cirugia_id
    JOIN paciente p          ON p.paciente_id = ci.paciente_id
    WHERE ci.cirugia_id = $1
  `, [id]);

  const equipo = await pool.query<EquipoMedico>(`
    SELECT u.nombre, m.especialidad, m.matricula_profesional, cm.rol
    FROM cirugia_medica cm
    JOIN medico m  ON m.medico_id = cm.medico_id
    JOIN usuario u ON u.usuario_id = m.usuario_id
    WHERE cm.cirugia_id = $1
    ORDER BY cm.rol, u.nombre
  `, [id]);

  const plan = await pool.query<PlanDetalle>(`
    SELECT pp.plan_pago_id, pp.tipo_plan, pp.monto_financiado, pp.tasa_interes_mensual,
           pp.numero_cuotas, pp.saldo_pendiente, pp.estado, pp.fecha_inicio,
           '' AS cirugia, ci.fecha_programada, ci.estado AS estado_cirugia
    FROM plan_pago pp
    JOIN cirugia ci ON ci.cirugia_id = pp.cirugia_id
    WHERE pp.cirugia_id = $1
  `, [id]);

  const cuotas = plan.rows[0]
    ? await pool.query<CuotaDetalle>(`
        SELECT cuota_id, numero_cuota, monto_capital, monto_interes, monto_total,
               monto_pagado, fecha_vencimiento, estado
        FROM cuota WHERE plan_pago_id = $1 ORDER BY numero_cuota
      `, [plan.rows[0].plan_pago_id])
    : { rows: [] as CuotaDetalle[] };

  return {
    cirugia: cirugia.rows[0] ?? null,
    equipo: equipo.rows,
    plan: plan.rows[0] ?? null,
    cuotas: cuotas.rows,
  };
}
