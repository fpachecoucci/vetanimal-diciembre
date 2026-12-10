// Agenda de turnos: calcula qué horarios se pueden reservar según las franjas de
// atención de cada veterinario (tabla horarios_veterinario), la duración del
// servicio y los turnos que ya tiene tomados.

export const ZONA_HORARIA = "America/Argentina/Buenos_Aires";

// Cada cuántos minutos se ofrece un horario de inicio
const PASO_MIN = 30;

// Fecha de hoy en la clínica, "YYYY-MM-DD", sin depender de la zona horaria del servidor
export const hoyLocal = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_HORARIA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

// Hora actual en la clínica, "HH:MM"
export const horaLocal = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONA_HORARIA,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());

export const sumarDias = (fecha: string, dias: number) => {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().substring(0, 10);
};

const aMinutos = (hora: string) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};

const aHora = (minutos: number) =>
  `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;

type Consulta = (sql: string, params?: any[]) => Promise<any[]>;

export interface HorarioDisponible {
  hora: string;
  // Veterinarios libres en ese horario, primero el que menos turnos tiene ese día
  veterinarios: number[];
}

interface Franja {
  veterinario_id: number;
  dia_semana: number;
  inicio: string;
  fin: string;
}

interface TurnoTomado {
  veterinario_id: number;
  fecha: string;
  hora: string;
  duracion_min: number;
}

// Cálculo puro de los horarios libres de un día: franjas de atención de los profesionales
// (ya filtradas por sede) menos los turnos que cada uno tiene tomados ese día en
// cualquier sede (un profesional no puede estar en dos lugares a la vez).
function calcularLibres(
  fecha: string,
  franjas: Franja[],
  turnos: TurnoTomado[],
  duracionMin: number
): HorarioDisponible[] {
  const hoy = hoyLocal();
  if (fecha < hoy) return [];
  const minimoHoy = fecha === hoy ? aMinutos(horaLocal()) : -1;
  const diaSemana = new Date(`${fecha}T12:00:00Z`).getUTCDay();

  const ocupados = new Map<number, Array<[number, number]>>();
  for (const t of turnos) {
    if (t.fecha !== fecha) continue;
    const inicio = aMinutos(t.hora);
    const lista = ocupados.get(t.veterinario_id) ?? [];
    lista.push([inicio, inicio + t.duracion_min]);
    ocupados.set(t.veterinario_id, lista);
  }

  const libres = new Map<number, Set<number>>();
  for (const franja of franjas) {
    if (franja.dia_semana !== diaSemana) continue;
    const fin = aMinutos(franja.fin);
    const tomados = ocupados.get(franja.veterinario_id) ?? [];
    for (let inicio = aMinutos(franja.inicio); inicio + duracionMin <= fin; inicio += PASO_MIN) {
      if (inicio <= minimoHoy) continue;
      const seSolapa = tomados.some(([desde, hasta]) => inicio < hasta && desde < inicio + duracionMin);
      if (seSolapa) continue;
      const vets = libres.get(inicio) ?? new Set<number>();
      vets.add(franja.veterinario_id);
      libres.set(inicio, vets);
    }
  }

  const carga = (vetId: number) => ocupados.get(vetId)?.length ?? 0;
  return [...libres.entries()]
    .sort(([a], [b]) => a - b)
    .map(([inicio, vets]) => ({
      hora: aHora(inicio),
      veterinarios: [...vets].sort((a, b) => carga(a) - carga(b) || a - b),
    }));
}

async function leerFranjas(consulta: Consulta, sedeId: number | null, diaSemana?: number): Promise<Franja[]> {
  const filtros: string[] = [];
  const params: any[] = [];
  if (diaSemana !== undefined) {
    filtros.push("h.dia_semana = ?");
    params.push(diaSemana);
  }
  if (sedeId) {
    filtros.push("h.sede_id = ?");
    params.push(sedeId);
  }
  return consulta(
    `SELECT h.veterinario_id, h.dia_semana,
            to_char(h.hora_inicio, 'HH24:MI') AS inicio,
            to_char(h.hora_fin, 'HH24:MI') AS fin
     FROM horarios_veterinario h
     JOIN usuarios u ON u.id = h.veterinario_id AND u.rol = 'veterinario' AND u.activo
     ${filtros.length ? `WHERE ${filtros.join(" AND ")}` : ""}`,
    params
  );
}

// Horarios de inicio libres de un día. Con sedeId solo cuentan los profesionales que ese
// día atienden en esa sede.
export async function horariosDisponibles(
  consulta: Consulta,
  fecha: string,
  duracionMin: number,
  sedeId: number | null = null
): Promise<HorarioDisponible[]> {
  if (fecha < hoyLocal()) return [];
  const diaSemana = new Date(`${fecha}T12:00:00Z`).getUTCDay();
  const [franjas, turnos] = await Promise.all([
    leerFranjas(consulta, sedeId, diaSemana),
    consulta(
      `SELECT veterinario_id, fecha, to_char(hora, 'HH24:MI') AS hora, duracion_min
       FROM turnos
       WHERE fecha = ? AND estado <> 'cancelado' AND veterinario_id IS NOT NULL`,
      [fecha]
    ),
  ]);
  return calcularLibres(fecha, franjas, turnos, duracionMin);
}

// Días de un mes ("YYYY-MM") que tienen al menos un horario libre para esa duración y
// sede. Lo usa el calendario para distinguir días disponibles de no disponibles.
export async function diasDisponibles(
  consulta: Consulta,
  mes: string,
  duracionMin: number,
  sedeId: number | null = null
): Promise<string[]> {
  const desde = `${mes}-01`;
  const [anio, numMes] = mes.split("-").map(Number);
  const totalDias = new Date(Date.UTC(anio, numMes, 0)).getUTCDate();
  const hasta = `${mes}-${String(totalDias).padStart(2, "0")}`;
  const hoy = hoyLocal();
  if (hasta < hoy) return [];

  const [franjas, turnos] = await Promise.all([
    leerFranjas(consulta, sedeId),
    consulta(
      `SELECT veterinario_id, fecha, to_char(hora, 'HH24:MI') AS hora, duracion_min
       FROM turnos
       WHERE fecha BETWEEN ? AND ? AND estado <> 'cancelado' AND veterinario_id IS NOT NULL`,
      [desde, hasta]
    ),
  ]);

  const dias: string[] = [];
  for (let dia = 1; dia <= totalDias; dia++) {
    const fecha = `${mes}-${String(dia).padStart(2, "0")}`;
    if (fecha < hoy) continue;
    if (calcularLibres(fecha, franjas, turnos, duracionMin).length > 0) dias.push(fecha);
  }
  return dias;
}

// Grilla completa de un día en una sede: todos los horarios de inicio que la sede ofrece
// ese día, marcando cuáles siguen libres y cuáles ya están ocupados.
export async function grillaDelDia(
  consulta: Consulta,
  fecha: string,
  duracionMin: number,
  sedeId: number | null = null
): Promise<Array<{ hora: string; disponible: boolean }>> {
  if (fecha < hoyLocal()) return [];
  const diaSemana = new Date(`${fecha}T12:00:00Z`).getUTCDay();
  const [franjas, turnos] = await Promise.all([
    leerFranjas(consulta, sedeId, diaSemana),
    consulta(
      `SELECT veterinario_id, fecha, to_char(hora, 'HH24:MI') AS hora, duracion_min
       FROM turnos
       WHERE fecha = ? AND estado <> 'cancelado' AND veterinario_id IS NOT NULL`,
      [fecha]
    ),
  ]);
  const todos = calcularLibres(fecha, franjas, [], duracionMin);
  const libres = new Set(calcularLibres(fecha, franjas, turnos, duracionMin).map((h) => h.hora));
  return todos.map((h) => ({ hora: h.hora, disponible: libres.has(h.hora) }));
}
