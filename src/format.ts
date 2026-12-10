const ZONA_HORARIA = "America/Argentina/Buenos_Aires";

// Fecha de hoy en la clínica, "YYYY-MM-DD". No usar toISOString(): devuelve la fecha
// en UTC y a partir de las 21:00 de Argentina ya marca el día siguiente.
export const hoyLocal = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_HORARIA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

export const formatPrecio = (monto: number) =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(monto);

// "2026-08-15" o "2026-08-15 10:30:00" → "15/08/2026"
export const formatFecha = (fecha?: string | null) => {
  if (!fecha) return "";
  const [anio, mes, dia] = fecha.substring(0, 10).split("-");
  return dia && mes && anio ? `${dia}/${mes}/${anio}` : fecha;
};

// "2026-08-15" → "sábado 15 de agosto de 2026"
export const formatFechaLarga = (fecha: string) =>
  new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${fecha.substring(0, 10)}T12:00:00Z`));

// Edad guardada en años (puede tener decimales): 4 → "4 años", 0.5 → "6 meses"
export const formatEdad = (edad?: number | null) => {
  if (edad === null || edad === undefined || Number.isNaN(Number(edad))) return "";
  const n = Number(edad);
  if (n < 1) {
    const meses = Math.max(1, Math.round(n * 12));
    return `${meses} ${meses === 1 ? "mes" : "meses"}`;
  }
  const anios = Math.floor(n);
  return `${anios} ${anios === 1 ? "año" : "años"}`;
};

// "28456789" → "28.456.789"
export const formatDni = (dni?: string | null) => {
  const d = (dni || "").replace(/\D/g, "");
  if (!d) return "";
  return d.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

// 1258291 → "1,2 MB"
export const formatTamano = (bytes?: number | null) => {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${Math.round(b / 1024)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
};

// "2026-12-15" → "Martes, 15 de diciembre de 2026"
export const formatFechaTitulo = (fecha: string) => {
  const t = formatFechaLarga(fecha);
  return t.charAt(0).toUpperCase() + t.slice(1);
};
