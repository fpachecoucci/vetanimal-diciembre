// Textos y reglas compartidas de la historia clínica (línea de tiempo, detalle del
// episodio y formulario de registro).
import { ConsultaTipo, EstudioEstado, IndicacionEstado } from "./types";

export const TIPOS_ATENCION: Array<{ valor: ConsultaTipo; etiqueta: string; color: string }> = [
  { valor: "CONTROL", etiqueta: "Control de rutina", color: "#2563eb" },
  { valor: "EMERGENCIA", etiqueta: "Emergencia / Urgencia", color: "#dc2626" },
  { valor: "VACUNA", etiqueta: "Vacunación", color: "#64748b" },
  { valor: "CIRUGIA", etiqueta: "Cirugía", color: "#7c3aed" },
  { valor: "DIAGNOSTICO", etiqueta: "Diagnóstico", color: "#d97706" },
];

export const etiquetaTipo = (tipo: string) =>
  TIPOS_ATENCION.find((t) => t.valor === tipo)?.etiqueta ?? tipo;

export const ESTADOS_ESTUDIO: Array<{ valor: EstudioEstado; etiqueta: string }> = [
  { valor: "PENDIENTE", etiqueta: "Pendiente" },
  { valor: "EN_CURSO", etiqueta: "En curso" },
  { valor: "FINALIZADO", etiqueta: "Finalizado" },
];

export const ESTADOS_INDICACION: Array<{ valor: IndicacionEstado; etiqueta: string }> = [
  { valor: "VIGENTE", etiqueta: "Vigente" },
  { valor: "FINALIZADA", etiqueta: "Finalizada" },
  { valor: "SUSPENDIDA", etiqueta: "Suspendida" },
];

export const TIPOS_ESTUDIO = ["Laboratorio", "Radiografía", "Ecografía", "Cardiología / ECG", "Tomografía", "Citología", "Otro"];
export const VIAS = ["Oral", "Subcutánea", "Intramuscular", "Intravenosa", "Tópica", "Oftálmica", "Ótica", "Inhalatoria", "Otra"];
export const CATEGORIAS_ADJUNTO = ["Informe", "Radiografía", "Fotografía", "Laboratorio", "Documento"];

// "2 estudios", "1 receta", "3 adjuntos"
export const plural = (n: number, singular: string, pluralTexto: string) =>
  `${n} ${n === 1 ? singular : pluralTexto}`;

// Límite por archivo pensado para Vercel (cada pedido admite ~4,5 MB): los PDF y
// documentos hasta 3 MB; las imágenes se comprimen en el navegador antes de subirlas.
export const MAX_ARCHIVO_MB = 3;

const leerComoDataUrl = (archivo: Blob) =>
  new Promise<string>((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(String(lector.result));
    lector.onerror = () => reject(new Error("No se pudo leer el archivo."));
    lector.readAsDataURL(archivo);
  });

// Prepara un archivo para subir: comprime fotos grandes y controla el tamaño del resto
export async function prepararArchivo(archivo: File): Promise<{ dataUrl: string; mime: string; tamano: number }> {
  const permitidos = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  if (!permitidos.includes(archivo.type)) {
    throw new Error(`«${archivo.name}»: formato no soportado. Usá PDF, JPG, PNG, WebP, GIF o Word.`);
  }
  if (archivo.type.startsWith("image/") && archivo.type !== "image/gif" && archivo.size > 900 * 1024) {
    const dataUrl = await comprimirImagen(archivo);
    const tamano = Math.round((dataUrl.length - dataUrl.indexOf(",") - 1) * 0.75);
    return { dataUrl, mime: "image/jpeg", tamano };
  }
  if (archivo.size > MAX_ARCHIVO_MB * 1024 * 1024) {
    throw new Error(`«${archivo.name}» pesa más de ${MAX_ARCHIVO_MB} MB. Subí una versión más liviana.`);
  }
  return { dataUrl: await leerComoDataUrl(archivo), mime: archivo.type, tamano: archivo.size };
}

async function comprimirImagen(archivo: File): Promise<string> {
  const url = URL.createObjectURL(archivo);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error(`No se pudo abrir la imagen «${archivo.name}».`));
      i.src = url;
    });
    const escala = Math.min(1, 1800 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * escala);
    canvas.height = Math.round(img.height * escala);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}
