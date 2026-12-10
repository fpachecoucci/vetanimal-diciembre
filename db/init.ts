// Prepara la base de datos: crea las tablas (db/schema.sql) y, si están vacías,
// carga los datos iniciales. El servidor lo ejecuta solo al arrancar (y en Vercel,
// en la primera petición), así que no hace falta correr ningún comando a mano.
// `npm run db:reset` lo usa con { reset: true } para empezar de cero.
//
// Si existe data_storage.json (el archivo que usaba la versión anterior), se
// importan esos datos; si no, se usan los de demostración de db/seed-data.ts.

import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import type { PoolClient } from "pg";
import { ejecutar, withClient } from "./pool.js";
import { guardarImagen } from "./imagenes.js";
import { hoyLocal, sumarDias } from "../server/agenda.js";
import * as seed from "./seed-data.js";

const TABLAS = [
  "adjuntos_clinicos",
  "recetas",
  "ordenes_medicas",
  "sede_servicios",
  "avisos_operativos",
  "suscripciones_push",
  "operativos_moviles",
  "sesiones",
  "recuperaciones_password",
  "horarios_veterinario",
  "pagos",
  "pedido_items",
  "pedidos",
  "productos",
  "estudios",
  "vacunas",
  "consultas",
  "turnos",
  "derivaciones",
  "centros_derivacion",
  "servicios",
  "mascotas",
  "usuarios",
  "sedes",
];

function leerDatos() {
  const datos: Record<string, any[]> = {
    users: seed.users,
    pets: seed.pets,
    turnos: seed.turnos,
    consultas: seed.consultas,
    vacunas: seed.vacunas,
    estudios: seed.estudios,
    centrosDerivacion: seed.centrosDerivacion,
    derivaciones: seed.derivaciones,
    products: seed.products,
    orders: [],
  };

  const jsonPath = path.join(process.cwd(), "data_storage.json");
  if (fs.existsSync(jsonPath)) {
    const json = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
    for (const clave of Object.keys(datos)) {
      if (Array.isArray(json[clave])) datos[clave] = json[clave];
    }
    console.log("Origen de los datos: data_storage.json (datos de la versión anterior)");
  } else {
    console.log("Origen de los datos: db/seed-data.ts (datos de demostración)");
  }
  return datos;
}

async function cargarDatos(conn: PoolClient) {
  const datos = leerDatos();
  const insertar = (tabla: string, fila: Record<string, any>) =>
    ejecutar(conn, `INSERT INTO ${tabla} SET ?`, [fila]);

  const matriculas = new Map(seed.users.map((u: any) => [u.id, u.matricula ?? null]));
  const usuarios = new Set<number>();
  const mascotas = new Set<number>();
  const centros = new Set<string>();
  const derivaciones = new Set<number>();
  const productos = new Set<number>();
  let omitidos = 0;

  // Sedes primero: los horarios de los profesionales y los turnos apuntan a ellas
  for (const sede of seed.sedes) {
    await insertar("sedes", sede);
  }

  for (const u of datos.users) {
    await insertar("usuarios", {
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      password_hash: bcrypt.hashSync(String(u.password ?? ""), 10),
      rol: u.rol === "veterinario" ? "veterinario" : "cliente",
      telefono: u.telefono || "",
      especialidad: u.especialidad ?? null,
      matricula: u.matricula ?? (u.rol === "veterinario" ? matriculas.get(u.id) ?? null : null),
      foto: u.foto ?? null,
      dni: u.dni ? String(u.dni).replace(/\D/g, "") : null,
    });
    usuarios.add(u.id);
  }

  // Horarios de atención de cada profesional, cada franja en una sede. Los profesionales
  // que no figuran en seed.horarios reciben el de la clínica en completarHorarios().
  for (const h of seed.horarios) {
    if (!usuarios.has(h.veterinario_id)) continue;
    await insertar("horarios_veterinario", h);
  }

  for (const p of datos.pets) {
    if (!usuarios.has(p.usuario_id)) { omitidos++; continue; }
    await insertar("mascotas", {
      id: p.id,
      usuario_id: p.usuario_id,
      nombre: p.nombre,
      especie: p.especie,
      raza: p.raza || "",
      edad: p.edad ?? null,
      peso: p.peso ?? null,
      foto: await guardarImagen(p.foto),
      estado_salud: p.estado_salud || "Estable",
      alergias: p.alergias ?? "",
      condiciones_cronicas: p.condiciones_cronicas ?? "",
      ...(p.creado_en && { creado_en: p.creado_en }),
    });
    mascotas.add(p.id);
  }

  for (const s of seed.services as any[]) {
    await insertar("servicios", {
      id: s.id,
      nombre: s.nombre,
      descripcion: s.descripcion,
      duracion_min: s.duracion_min,
      precio: s.precio,
      icono: s.icono,
      categoria: s.categoria,
      especialidad: s.especialidad ?? null,
      estudio_sugerido: s.estudio_sugerido ?? null,
      derivacion_habilitada: s.derivacion_habilitada ? 1 : 0,
      requiere_evaluacion: seed.condicionesServicios[s.id]?.requiere_evaluacion ? 1 : 0,
      duracion_variable: seed.condicionesServicios[s.id]?.duracion_variable ? 1 : 0,
      mostrar_precio: seed.condicionesServicios[s.id]?.mostrar_precio === false ? 0 : 1,
      condiciones: seed.condicionesServicios[s.id]?.condiciones ?? null,
    });
  }
  for (const [sedeId, ids] of Object.entries(seed.sedeServicios)) {
    for (const servicioId of ids) {
      await insertar("sede_servicios", { sede_id: Number(sedeId), servicio_id: servicioId });
    }
  }
  const servicios = new Map(seed.services.map((s) => [s.id, s.duracion_min]));

  for (const [orden, c] of datos.centrosDerivacion.entries()) {
    await insertar("centros_derivacion", {
      id: c.id,
      nombre: c.nombre,
      direccion: c.direccion,
      localidad: c.localidad,
      telefono: c.telefono || "",
      whatsapp: c.whatsapp ?? null,
      horarios: c.horarios || "",
      especialidades: JSON.stringify(c.especialidades ?? []),
      equipamiento: JSON.stringify(c.equipamiento ?? []),
      medico_responsable: c.medico_responsable || "",
      distancia_estimada: c.distancia_estimada || "",
      acepta_urgencias: c.acepta_urgencias ? 1 : 0,
      orden,
    });
    centros.add(c.id);
  }

  for (const d of datos.derivaciones) {
    const centroId = d.centro_destino?.id;
    if (!mascotas.has(d.mascota_id) || !usuarios.has(d.veterinario_emisor_id) || !centros.has(centroId)) {
      omitidos++;
      continue;
    }
    await insertar("derivaciones", {
      id: d.id,
      codigo: d.codigo,
      mascota_id: d.mascota_id,
      veterinario_emisor_id: d.veterinario_emisor_id,
      centro_destino_id: centroId,
      edad: d.edad ?? null,
      peso: d.peso ?? null,
      especialidad_derivada: d.especialidad_derivada,
      estudio_solicitado: d.estudio_solicitado,
      motivo_derivacion: d.motivo_derivacion,
      sospecha_diagnostica: d.sospecha_diagnostica,
      resumen_clinico: d.resumen_clinico ?? null,
      indicaciones_previas: d.indicaciones_previas ?? null,
      fecha_emision: d.fecha_emision,
      fecha_validez_hasta: d.fecha_validez_hasta,
      estado: d.estado || "activa",
      ...(d.creado_en && { creado_en: d.creado_en }),
    });
    derivaciones.add(d.id);
  }

  for (const t of datos.turnos) {
    if (!mascotas.has(t.mascota_id) || !servicios.has(t.servicio_id)) { omitidos++; continue; }
    await insertar("turnos", {
      id: t.id,
      mascota_id: t.mascota_id,
      servicio_id: t.servicio_id,
      veterinario_id: usuarios.has(t.veterinario_id) ? t.veterinario_id : null,
      fecha: t.fecha,
      hora: t.hora,
      duracion_min: servicios.get(t.servicio_id),
      estado: t.estado,
      notas: t.notas ?? "",
      es_especializado: t.es_especializado ? 1 : 0,
      especialidad: t.especialidad ?? null,
      estudio_solicitado: t.estudio_solicitado ?? null,
      sintomas_observados: t.sintomas_observados ?? null,
      tiene_estudios_previos: t.tiene_estudios_previos ? 1 : 0,
      derivacion_id: derivaciones.has(t.derivacion_id) ? t.derivacion_id : null,
      sede_id: 1,
      ...(t.creado_en && { creado_en: t.creado_en }),
    });
  }

  for (const c of datos.consultas) {
    if (!mascotas.has(c.mascota_id)) { omitidos++; continue; }
    await insertar("consultas", {
      id: c.id,
      mascota_id: c.mascota_id,
      veterinario_id: usuarios.has(c.veterinario_id) ? c.veterinario_id : null,
      fecha: c.fecha,
      tipo: c.tipo,
      titulo: c.titulo,
      descripcion: c.descripcion,
      ...(c.creado_en && { creado_en: c.creado_en }),
    });
  }

  for (const v of datos.vacunas) {
    if (!mascotas.has(v.mascota_id)) { omitidos++; continue; }
    await insertar("vacunas", {
      id: v.id,
      mascota_id: v.mascota_id,
      nombre: v.nombre,
      fecha_aplicacion: v.fecha_aplicacion ?? null,
      fecha_refuerzo: v.fecha_refuerzo ?? null,
    });
  }

  for (const e of datos.estudios) {
    if (!mascotas.has(e.mascota_id)) { omitidos++; continue; }
    await insertar("estudios", {
      id: e.id,
      mascota_id: e.mascota_id,
      nombre: e.nombre,
      tipo: e.tipo || "Radiografía",
      fecha: e.fecha,
      zona_anatomica: e.zona_anatomica ?? null,
      imagen_url: await guardarImagen(e.imagen_url),
      observaciones: e.observaciones ?? null,
      veterinario_id: usuarios.has(e.veterinario_id) ? e.veterinario_id : null,
      veterinario_nombre: e.veterinario_nombre ?? null,
      institucion: e.institucion ?? null,
      resultado_url: e.resultado_url || "#",
    });
  }

  // Episodio clínico completo de ejemplo (Mejora 1): sus estudios, órdenes, recetas y
  // adjuntos quedan en las tablas relacionadas por consulta_id.
  const ep = seed.episodioEjemplo;
  if (mascotas.has(ep.consulta.mascota_id)) {
    await insertar("consultas", ep.consulta);
    for (const [i, e] of ep.estudios.entries()) {
      await insertar("estudios", {
        // Los estudios de demostración usan los ids 1 a 4
        id: 100 + i,
        mascota_id: ep.consulta.mascota_id,
        consulta_id: ep.consulta.id,
        fecha: ep.consulta.fecha,
        veterinario_id: ep.consulta.veterinario_id,
        veterinario_nombre: "Dr. Santiago Méndez (MP 14.280)",
        institucion: "VetAnimal - Sede Centro",
        resultado_url: "#",
        ...e,
      });
    }
    for (const [orden, o] of ep.ordenes.entries()) {
      await insertar("ordenes_medicas", { consulta_id: ep.consulta.id, fecha_inicio: ep.consulta.fecha, orden, ...o });
    }
    for (const [orden, r] of ep.recetas.entries()) {
      await insertar("recetas", { consulta_id: ep.consulta.id, fecha_inicio: ep.consulta.fecha, orden, ...r });
    }
    for (const a of ep.adjuntos) {
      await insertar("adjuntos_clinicos", { consulta_id: ep.consulta.id, ...a });
    }
  }

  for (const p of datos.products) {
    await insertar("productos", {
      id: p.id,
      nombre: p.nombre,
      categoria: p.categoria || "Medicamentos",
      etiqueta: p.etiqueta || "",
      descripcion: p.descripcion || "",
      precio: p.precio,
      requiere_receta: p.requiere_receta ? 1 : 0,
      stock: Math.max(0, Number(p.stock) || 0),
      imagen: await guardarImagen(p.imagen),
    });
    productos.add(p.id);
  }

  for (const o of datos.orders) {
    if (!usuarios.has(o.usuario_id)) { omitidos++; continue; }
    await insertar("pedidos", {
      id: o.id,
      usuario_id: o.usuario_id,
      total: o.total,
      estado: o.estado || "pendiente",
      ...(o.creado_en && { creado_en: o.creado_en }),
    });
    for (const it of o.items ?? []) {
      await insertar("pedido_items", {
        pedido_id: o.id,
        producto_id: productos.has(it.producto_id) ? it.producto_id : null,
        cantidad: it.cantidad,
        precio_unitario: it.precio_unitario,
        producto_nombre: it.producto_nombre || "Producto",
        producto_imagen: it.producto_imagen ?? null,
      });
    }
  }

  for (const { en_dias, ...operativo } of seed.operativosMoviles) {
    await insertar("operativos_moviles", { ...operativo, fecha: sumarDias(hoyLocal(), en_dias) });
  }

  return omitidos;
}

// Varias instancias (por ejemplo, funciones de Vercel en frío) pueden arrancar a la vez:
// un advisory lock de Postgres evita que dos carguen los datos iniciales en paralelo.
const LOCK_ID = 727274;

const SIN_ID = ["avisos_operativos", "sesiones", "recuperaciones_password", "centros_derivacion", "sede_servicios"];

export async function prepararBaseDeDatos({ reset = false } = {}) {
  // DB_INIT=0 arranca sin tocar el esquema: para servidores de prueba que comparten
  // la base con la versión publicada.
  if (process.env.DB_INIT === "0" && !reset) {
    console.log("DB_INIT=0: se omite la preparación de la base.");
    return;
  }

  await withClient(async (conn) => {
    // Si otra instancia está preparando la base, se espera un rato acotado. Si no
    // suelta el lock (por ejemplo, una función de Vercel congelada a mitad de camino),
    // se sigue adelante en vez de dejar colgada toda la API: las tablas ya existen.
    let tengoLock = false;
    for (let intento = 0; intento < 8 && !tengoLock; intento++) {
      const { rows } = await conn.query("SELECT pg_try_advisory_lock($1) AS ok", [LOCK_ID]);
      tengoLock = Boolean(rows[0].ok);
      if (!tengoLock) await new Promise((r) => setTimeout(r, 1000));
    }
    if (!tengoLock) {
      console.warn("[DB] Otra instancia está preparando la base; se continúa sin esperar más.");
      return;
    }
    try {
      // Que ningún ALTER quede esperando para siempre detrás de una consulta larga
      await conn.query("SET lock_timeout = '8s'");
      await aplicar(conn, reset);
    } finally {
      await conn.query("SELECT pg_advisory_unlock($1)", [LOCK_ID]).catch(() => {});
    }
  });
}

// Un veterinario sin franjas de atención no aparece nunca en la agenda y los clientes
// ven "no hay horarios disponibles". Si alguno quedó sin horario (por ejemplo, porque
// los datos se cargaron a mano en la base), se le pone el de la clínica: lunes a
// sábado de 08:30 a 20:00. Después se ajusta desde la tabla horarios_veterinario.
async function completarHorarios(conn: PoolClient) {
  const res = await conn.query(
    `INSERT INTO horarios_veterinario (veterinario_id, dia_semana, hora_inicio, hora_fin, sede_id)
     SELECT u.id, d.dia, '08:30', '20:00', (SELECT id FROM sedes WHERE activo ORDER BY orden, id LIMIT 1)
     FROM usuarios u
     CROSS JOIN generate_series(1, 6) AS d(dia)
     WHERE u.rol = 'veterinario'
       AND NOT EXISTS (SELECT 1 FROM horarios_veterinario h WHERE h.veterinario_id = u.id)`
  );
  if (res.rowCount) {
    console.log(`Horario de atención inicial cargado para ${res.rowCount / 6} veterinario(s) que no tenían.`);
  }
}

// Bases que ya tenían datos antes de las mejoras de diciembre 2026 (por ejemplo, una
// copia de la base original hecha con `npm run db:clonar`): se cargan las sedes y las
// condiciones del catálogo, y los horarios y turnos sin sede pasan a la sede principal.
// Solo se hace la primera vez (cuando la tabla de sedes está vacía), así que no pisa
// cambios posteriores.
async function completarMejoras(conn: PoolClient) {
  const { rows } = await conn.query("SELECT COUNT(*)::int AS total FROM sedes");
  if (rows[0].total === 0) {
    await conn.query("BEGIN");
    try {
      for (const sede of seed.sedes) {
        await ejecutar(conn, "INSERT INTO sedes SET ?", [sede]);
      }
      await conn.query(
        "SELECT setval(pg_get_serial_sequence('sedes', 'id'), (SELECT MAX(id) FROM sedes) + 1, false)"
      );
      const { rows: servicios } = await conn.query("SELECT id FROM servicios");
      const existentes = new Set(servicios.map((s: any) => s.id));
      for (const s of servicios) {
        // La sede principal ofrece todo el catálogo; las demás, lo definido en seed-data
        const sedesDelServicio = Object.entries(seed.sedeServicios)
          .filter(([sedeId, ids]) => Number(sedeId) === 1 || ids.includes(s.id))
          .map(([sedeId]) => Number(sedeId));
        for (const sedeId of sedesDelServicio) {
          await conn.query("INSERT INTO sede_servicios (sede_id, servicio_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [sedeId, s.id]);
        }
        const c = seed.condicionesServicios[s.id];
        if (c && existentes.has(s.id)) {
          await conn.query(
            `UPDATE servicios SET requiere_evaluacion = $1, duracion_variable = $2, mostrar_precio = $3,
                    condiciones = COALESCE(condiciones, $4) WHERE id = $5`,
            [Boolean(c.requiere_evaluacion), Boolean(c.duracion_variable), c.mostrar_precio !== false, c.condiciones ?? null, s.id]
          );
        }
      }
      await conn.query("COMMIT");
      console.log("[DB] Sedes de atención y condiciones del catálogo cargadas.");
    } catch (err) {
      await conn.query("ROLLBACK");
      throw err;
    }
  }
  const principal = "(SELECT id FROM sedes WHERE activo ORDER BY orden, id LIMIT 1)";
  await conn.query(`UPDATE horarios_veterinario SET sede_id = ${principal} WHERE sede_id IS NULL`);
  await conn.query(`UPDATE turnos SET sede_id = ${principal} WHERE sede_id IS NULL`);
}

async function aplicar(conn: PoolClient, reset: boolean) {
  if (reset) {
    await conn.query(`DROP TABLE IF EXISTS ${TABLAS.join(", ")} CASCADE`);
    console.log("Tablas anteriores eliminadas.");
  }

  // Si las tablas ya existen (como en Supabase), las sentencias no cambian nada.
  await conn.query(fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf-8"));

  const { rows } = await conn.query("SELECT COUNT(*)::int AS total FROM usuarios");
  if (rows[0].total > 0) {
    await completarMejoras(conn);
    await completarHorarios(conn);
    return;
  }

  console.log("[DB] Base vacía: cargando datos iniciales...");

  await conn.query("BEGIN");
  try {
    const omitidos = await cargarDatos(conn);
    // Los datos iniciales traen ids explícitos: se adelantan las secuencias para que
    // los registros nuevos no choquen con ellos.
    for (const tabla of TABLAS.filter((t) => !SIN_ID.includes(t))) {
      const minimo = tabla === "pedidos" ? 1000 : 0;
      await conn.query(
        `SELECT setval(pg_get_serial_sequence('${tabla}', 'id'), GREATEST((SELECT COALESCE(MAX(id), 0) FROM ${tabla}), ${minimo}) + 1, false)`
      );
    }
    await conn.query("COMMIT");
    await completarHorarios(conn);
    if (omitidos > 0) console.log(`Se omitieron ${omitidos} registros que apuntaban a datos inexistentes.`);
  } catch (err) {
    await conn.query("ROLLBACK");
    throw err;
  }

  const resumen: string[] = [];
  for (const tabla of [...TABLAS].reverse()) {
    const { rows: conteo } = await conn.query(`SELECT COUNT(*)::int AS total FROM ${tabla}`);
    resumen.push(`${tabla}: ${conteo[0].total}`);
  }
  console.log(`[DB] Datos cargados → ${resumen.join(" · ")}`);
}
