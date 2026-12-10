// Copia todos los datos de la base ORIGINAL (Supabase) a la base NUEVA (local o la que
// indique POSTGRES_URL), sin modificar nada en la original.
//
//   npm run db:clonar
//
// - La conexión a la base original se abre en modo SOLO LECTURA
//   (default_transaction_read_only = on): Postgres rechaza cualquier INSERT, UPDATE,
//   DELETE o ALTER que intentara hacerse sobre ella.
// - En la base nueva se borran las tablas, se crean con el esquema actualizado
//   (db/schema.sql) y se cargan los datos de la original. Después se agregan las sedes,
//   las condiciones del catálogo y se asignan los horarios y turnos a la sede principal.
//
// Origen: ORIGEN_POSTGRES_URL (o el primer argumento). Destino: POSTGRES_URL.

import "dotenv/config";
import pg from "pg";
import { pool } from "./pool.js";
import { prepararBaseDeDatos } from "./init.js";

// Orden en que se copian (primero las tablas de las que dependen las demás)
const TABLAS = [
  "usuarios",
  "mascotas",
  "servicios",
  "centros_derivacion",
  "derivaciones",
  "horarios_veterinario",
  "turnos",
  "consultas",
  "vacunas",
  "estudios",
  "productos",
  "pedidos",
  "pedido_items",
  "pagos",
  "operativos_moviles",
  "avisos_operativos",
  "suscripciones_push",
  // Las sesiones y los enlaces de recuperación no se copian: hay que volver a ingresar
];

const SIN_ID = ["avisos_operativos", "centros_derivacion"];

const sinSslmode = (url: string) => url.replace(/([?&])sslmode=[^&]*&?/, "$1").replace(/[?&]$/, "");

async function main() {
  const origenUrl = (process.argv[2] || process.env.ORIGEN_POSTGRES_URL || "").trim();
  const destinoUrl = (process.env.POSTGRES_URL || "").trim();
  if (!origenUrl) throw new Error("Falta ORIGEN_POSTGRES_URL en el .env (la conexión de la base original).");
  if (!destinoUrl) throw new Error("Falta POSTGRES_URL en el .env (la base nueva).");
  if (sinSslmode(origenUrl) === sinSslmode(destinoUrl)) {
    throw new Error("POSTGRES_URL apunta a la misma base que ORIGEN_POSTGRES_URL. La copia se cancela para no tocar la original.");
  }

  const origen = new pg.Client({
    connectionString: sinSslmode(origenUrl),
    ssl: /localhost|127\.0\.0\.1/.test(origenUrl) ? undefined : { rejectUnauthorized: false },
    // Toda la sesión es de solo lectura: la base original no se puede modificar
    options: "-c default_transaction_read_only=on",
  });
  // Los valores se leen como texto, sin conversiones, para copiarlos exactos
  const comoTexto = { getTypeParser: () => (v: string) => v };

  console.log("Conectando a la base original (solo lectura)...");
  await origen.connect();
  const { rows: ro } = await origen.query("SHOW default_transaction_read_only");
  if (ro[0].default_transaction_read_only !== "on") {
    throw new Error("No se pudo abrir la base original en modo solo lectura. Copia cancelada.");
  }

  console.log("Preparando la base nueva (se borran sus tablas y se crean con el esquema actualizado)...");
  process.env.DB_INIT = "1";
  // Crea las tablas vacías. Con reset borra lo que hubiera en la base NUEVA.
  await prepararSoloEsquema();

  const destino = await pool.connect();
  try {
    await destino.query("BEGIN");
    for (const tabla of TABLAS) {
      const existe = await origen.query("SELECT to_regclass($1) AS t", [`public.${tabla}`]);
      if (!existe.rows[0].t) {
        console.log(`  ${tabla}: no existe en la original, se omite`);
        continue;
      }
      const res = await origen.query({ text: `SELECT * FROM ${tabla}`, types: comoTexto } as any);
      if (res.rows.length === 0) {
        console.log(`  ${tabla}: 0 filas`);
        continue;
      }
      // Solo las columnas que existen en las dos bases
      const { rows: colsDestino } = await destino.query(
        "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1",
        [tabla]
      );
      const enDestino = new Set(colsDestino.map((c) => c.column_name));
      const columnas = res.fields.map((f) => f.name).filter((c) => enDestino.has(c));
      const lista = columnas.map((c) => `"${c}"`).join(", ");
      for (const fila of res.rows) {
        const valores = columnas.map((c) => fila[c]);
        const marcadores = columnas.map((_, i) => `$${i + 1}`).join(", ");
        await destino.query(
          `INSERT INTO ${tabla} (${lista}) OVERRIDING SYSTEM VALUE VALUES (${marcadores})`,
          valores
        );
      }
      console.log(`  ${tabla}: ${res.rows.length} filas copiadas`);
    }

    // Las secuencias siguen después del último id copiado
    for (const tabla of TABLAS.filter((t) => !SIN_ID.includes(t))) {
      const minimo = tabla === "pedidos" ? 1000 : 0;
      await destino.query(
        `SELECT setval(pg_get_serial_sequence('${tabla}', 'id'), GREATEST((SELECT COALESCE(MAX(id), 0) FROM ${tabla}), ${minimo}) + 1, false)`
      );
    }
    await destino.query("COMMIT");
  } catch (err) {
    await destino.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    destino.release();
    await origen.end();
  }

  // Con datos ya cargados, esto agrega sedes, condiciones del catálogo y horarios por sede
  await prepararBaseDeDatos();
  console.log("\nCopia terminada. La base original no se modificó.");
}

// Borra y recrea las tablas de la base nueva sin cargar los datos de demostración
async function prepararSoloEsquema() {
  const fs = await import("fs");
  const path = await import("path");
  const cliente = await pool.connect();
  try {
    await cliente.query(`DROP TABLE IF EXISTS
      adjuntos_clinicos, recetas, ordenes_medicas, sede_servicios, avisos_operativos, suscripciones_push,
      operativos_moviles, sesiones, recuperaciones_password, horarios_veterinario, pagos, pedido_items,
      pedidos, productos, estudios, vacunas, consultas, turnos, derivaciones, centros_derivacion,
      servicios, mascotas, usuarios, sedes CASCADE`);
    await cliente.query(fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf-8"));
  } finally {
    cliente.release();
  }
}

main()
  .catch((err) => {
    console.error("\nNo se pudo copiar la base:", err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
