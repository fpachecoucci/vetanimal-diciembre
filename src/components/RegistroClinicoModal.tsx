import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Droplet,
  FileText,
  Heart,
  Image as ImageIcon,
  Loader2,
  Paperclip,
  Pill,
  Plus,
  Stethoscope,
  Thermometer,
  Trash2,
  Upload,
  User,
  Weight,
  Wind,
  X,
} from "lucide-react";
import { api, ApiError } from "../api";
import { useAuth } from "../context/AuthContext";
import { hoyLocal, formatTamano } from "../format";
import {
  CATEGORIAS_ADJUNTO,
  ESTADOS_ESTUDIO,
  ESTADOS_INDICACION,
  MAX_ARCHIVO_MB,
  TIPOS_ATENCION,
  TIPOS_ESTUDIO,
  VIAS,
  prepararArchivo,
} from "../historia";
import { ConsultaTipo, EpisodioClinico, EstudioEstado, IndicacionEstado, Pet, Veterinario } from "../types";

interface Props {
  pet: Pet;
  // Si viene, se edita ese episodio; si no, es un registro nuevo
  episodio?: EpisodioClinico | null;
  onClose: () => void;
  onSaved: (episodio: EpisodioClinico, otro: boolean) => void;
}

interface FilaReceta {
  medicamento: string;
  dosis: string;
  via: string;
  frecuencia: string;
  duracion: string;
  estado: IndicacionEstado;
}
interface FilaOrden {
  indicacion: string;
  frecuencia: string;
  duracion: string;
  estado: IndicacionEstado;
}
interface FilaEstudio {
  id?: number;
  nombre: string;
  tipo: string;
  fecha: string;
  profesional_area: string;
  estado: EstudioEstado;
  observaciones: string;
  archivo_url?: string;
  archivo_mime?: string;
  archivo_nombre?: string;
  subiendo?: boolean;
}
interface FilaAdjunto {
  id?: number;
  clave: string;
  nombre: string;
  categoria: string;
  mime: string;
  tamano_bytes: number;
  url?: string;
  subiendo?: boolean;
}

interface Formulario {
  tipo: ConsultaTipo | "";
  fecha: string;
  hora: string;
  veterinario_id: string;
  motivo_consulta: string;
  antecedentes: string;
  sintomas: string;
  tiempo_evolucion: string;
  temperatura: string;
  frecuencia_cardiaca: string;
  frecuencia_respiratoria: string;
  presion_arterial: string;
  peso: string;
  examen_fisico: string;
  hallazgos: string;
  diagnostico: string;
  descripcion: string;
  observaciones: string;
  recetas: FilaReceta[];
  ordenes: FilaOrden[];
  recomendaciones: string;
  estudios: FilaEstudio[];
  adjuntos: FilaAdjunto[];
  proximo_control: string;
  pautas_seguimiento: string;
}

const PESTANAS = [
  { clave: "consulta", titulo: "Datos de la consulta", icono: FileText },
  { clave: "examen", titulo: "Examen y diagnóstico", icono: Stethoscope },
  { clave: "tratamiento", titulo: "Tratamiento e indicaciones", icono: Pill },
  { clave: "estudios", titulo: "Estudios y adjuntos", icono: ImageIcon },
  { clave: "seguimiento", titulo: "Seguimiento", icono: CalendarClock },
] as const;

const horaActual = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Argentina/Buenos_Aires",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());

const txt = (v: unknown) => (v === null || v === undefined ? "" : String(v));

function formularioVacio(vetId: number | undefined, pet: Pet): Formulario {
  return {
    tipo: "",
    fecha: hoyLocal(),
    hora: horaActual(),
    veterinario_id: vetId ? String(vetId) : "",
    motivo_consulta: "",
    antecedentes: "",
    sintomas: "",
    tiempo_evolucion: "",
    temperatura: "",
    frecuencia_cardiaca: "",
    frecuencia_respiratoria: "",
    presion_arterial: "",
    peso: pet.peso ? String(pet.peso) : "",
    examen_fisico: "",
    hallazgos: "",
    diagnostico: "",
    descripcion: "",
    observaciones: "",
    recetas: [],
    ordenes: [],
    recomendaciones: "",
    estudios: [],
    adjuntos: [],
    proximo_control: "",
    pautas_seguimiento: "",
  };
}

function formularioDesde(e: EpisodioClinico): Formulario {
  return {
    tipo: e.tipo,
    fecha: e.fecha.substring(0, 10),
    hora: e.hora || "",
    veterinario_id: e.veterinario_id ? String(e.veterinario_id) : "",
    motivo_consulta: e.motivo_consulta || e.titulo || "",
    antecedentes: txt(e.antecedentes),
    sintomas: txt(e.sintomas),
    tiempo_evolucion: txt(e.tiempo_evolucion),
    temperatura: txt(e.temperatura),
    frecuencia_cardiaca: txt(e.frecuencia_cardiaca),
    frecuencia_respiratoria: txt(e.frecuencia_respiratoria),
    presion_arterial: txt(e.presion_arterial),
    peso: txt(e.peso),
    examen_fisico: txt(e.examen_fisico),
    hallazgos: txt(e.hallazgos),
    diagnostico: txt(e.diagnostico),
    descripcion: txt(e.descripcion),
    observaciones: txt(e.observaciones),
    recetas: e.recetas.map((r) => ({
      medicamento: r.medicamento,
      dosis: r.dosis,
      via: r.via,
      frecuencia: r.frecuencia,
      duracion: r.duracion,
      estado: r.estado,
    })),
    ordenes: e.ordenes.map((o) => ({ indicacion: o.indicacion, frecuencia: o.frecuencia, duracion: o.duracion, estado: o.estado })),
    recomendaciones: txt(e.recomendaciones),
    estudios: e.estudios.map((s) => {
      const archivo = s.imagen_url || (s.resultado_url && s.resultado_url !== "#" ? s.resultado_url : "");
      return {
        id: s.id,
        nombre: s.nombre,
        tipo: s.tipo || "Laboratorio",
        fecha: s.fecha?.substring(0, 10) || "",
        profesional_area: txt(s.profesional_area),
        estado: (s.estado as EstudioEstado) || "FINALIZADO",
        observaciones: txt(s.observaciones),
        archivo_url: archivo || undefined,
        archivo_mime: s.imagen_url ? "image/jpeg" : archivo ? "application/pdf" : undefined,
        archivo_nombre: s.archivo_nombre || (archivo ? "Archivo cargado" : undefined),
      };
    }),
    adjuntos: e.adjuntos.map((a) => ({
      id: a.id,
      clave: `a-${a.id}`,
      nombre: a.nombre,
      categoria: a.categoria,
      mime: a.mime,
      tamano_bytes: a.tamano_bytes,
      url: a.url,
    })),
    proximo_control: txt(e.proximo_control).substring(0, 10),
    pautas_seguimiento: txt(e.pautas_seguimiento),
  };
}

type Errores = Record<string, string>;

// Validación del formulario. Devuelve los errores por campo, con la pestaña de cada uno.
function validar(f: Formulario): { errores: Errores; pestana: Record<string, number> } {
  const errores: Errores = {};
  const pestana: Record<string, number> = {};
  const err = (campo: string, msg: string, tab: number) => {
    errores[campo] = msg;
    pestana[campo] = tab;
  };
  if (!f.tipo) err("tipo", "Elegí el tipo de atención.", 0);
  if (!f.fecha) err("fecha", "Indicá la fecha.", 0);
  else if (f.fecha > hoyLocal()) err("fecha", "La fecha no puede ser posterior a hoy.", 0);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(f.hora)) err("hora", "Indicá la hora.", 0);
  if (!f.veterinario_id) err("veterinario_id", "Elegí el profesional responsable.", 0);
  if (f.motivo_consulta.trim().length < 3) err("motivo_consulta", "Describí el motivo de consulta.", 0);

  const rango = (campo: keyof Formulario, nombre: string, min: number, max: number, entero = false) => {
    const v = String(f[campo]).trim().replace(",", ".");
    if (!v) return;
    const n = Number(v);
    if (!Number.isFinite(n) || n < min || n > max || (entero && !Number.isInteger(n))) {
      err(campo, `${nombre}: entre ${min} y ${max}.`, 1);
    }
  };
  rango("temperatura", "Temperatura", 30, 45);
  rango("frecuencia_cardiaca", "FC", 10, 400, true);
  rango("frecuencia_respiratoria", "FR", 4, 200, true);
  rango("peso", "Peso", 0.05, 80);
  if (f.presion_arterial.trim()) {
    const m = f.presion_arterial.replace(/\s/g, "").match(/^(\d{2,3})\/(\d{2,3})$/);
    if (!m || Number(m[1]) <= Number(m[2])) err("presion_arterial", "Formato: 110/70.", 1);
  }

  f.recetas.forEach((r, i) => {
    if (!r.medicamento.trim()) err(`receta-${i}-medicamento`, "Falta el medicamento.", 2);
    if (!r.dosis.trim()) err(`receta-${i}-dosis`, "Falta la dosis.", 2);
  });
  f.ordenes.forEach((o, i) => {
    if (!o.indicacion.trim()) err(`orden-${i}-indicacion`, "Falta la indicación.", 2);
  });
  f.estudios.forEach((e, i) => {
    if (!e.nombre.trim()) err(`estudio-${i}-nombre`, "Indicá el estudio.", 3);
  });
  if (f.proximo_control && f.fecha && f.proximo_control < f.fecha) {
    err("proximo_control", "Tiene que ser posterior a la fecha de la atención.", 4);
  }
  return { errores, pestana };
}

let claveAdjunto = 0;

export const RegistroClinicoModal: React.FC<Props> = ({ pet, episodio, onClose, onSaved }) => {
  const { user } = useAuth();
  const editando = Boolean(episodio);
  const inicial = useMemo(
    () => (episodio ? formularioDesde(episodio) : formularioVacio(user?.id, pet)),
    [episodio?.id]
  );
  const [form, setForm] = useState<Formulario>(inicial);
  const [base, setBase] = useState(JSON.stringify(inicial));
  const [tab, setTab] = useState(0);
  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [crearOtro, setCrearOtro] = useState(false);
  const [aviso, setAviso] = useState("");
  const [vets, setVets] = useState<Veterinario[]>([]);
  const cuerpoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<Veterinario[]>("/api/veterinarios")
      .then((data) => setVets(data.filter((v) => v.activo || String(v.id) === form.veterinario_id)))
      .catch(() => {});
  }, []);

  // Esc cierra (con la misma confirmación que Cancelar)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cancelar();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  });

  const hayCambios = JSON.stringify(form) !== base;
  const subiendo = form.estudios.some((e) => e.subiendo) || form.adjuntos.some((a) => a.subiendo);

  const cancelar = () => {
    if (guardando) return;
    if (hayCambios && !window.confirm("¿Descartar los cambios? Lo que cargaste en este registro no se va a guardar.")) return;
    onClose();
  };

  const set = <K extends keyof Formulario>(campo: K, valor: Formulario[K]) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    if (errores[campo as string]) setErrores((e) => ({ ...e, [campo as string]: "" }));
  };

  const irA = (n: number) => {
    setTab(n);
    cuerpoRef.current?.scrollTo({ top: 0 });
  };

  const siguiente = () => {
    // Al avanzar se validan los campos de la pestaña actual
    const { errores: todos, pestana } = validar(form);
    const deEsta = Object.fromEntries(Object.entries(todos).filter(([c]) => pestana[c] === tab));
    setErrores(deEsta);
    if (Object.keys(deEsta).length > 0) {
      setErrorGeneral("Revisá los campos marcados antes de continuar.");
      return;
    }
    setErrorGeneral("");
    irA(Math.min(tab + 1, PESTANAS.length - 1));
  };

  // ---------- Filas de las tablas ----------
  const actualizarFila = <K extends "recetas" | "ordenes" | "estudios" | "adjuntos">(
    lista: K,
    i: number,
    cambios: Partial<Formulario[K][number]>
  ) => {
    setForm((f) => ({ ...f, [lista]: (f[lista] as any[]).map((fila, j) => (j === i ? { ...fila, ...cambios } : fila)) }));
  };
  const quitarFila = (lista: "recetas" | "ordenes" | "estudios" | "adjuntos", i: number) =>
    setForm((f) => ({ ...f, [lista]: (f[lista] as any[]).filter((_, j) => j !== i) }));

  const subir = async (archivo: File) => {
    const { dataUrl, mime, tamano } = await prepararArchivo(archivo);
    return api<{ url: string; mime: string; tamano_bytes: number }>("/api/archivos-clinicos", {
      method: "POST",
      body: { archivo: dataUrl, nombre: archivo.name },
    }).then((r) => ({ ...r, tamano_bytes: r.tamano_bytes || tamano, mime: r.mime || mime }));
  };

  const agregarAdjuntos = async (archivos: FileList | null) => {
    if (!archivos) return;
    setErrorGeneral("");
    for (const archivo of Array.from(archivos)) {
      const clave = `n-${++claveAdjunto}`;
      const categoria = archivo.type === "application/pdf" ? "Informe" : archivo.type.startsWith("image/") ? "Fotografía" : "Documento";
      setForm((f) => ({
        ...f,
        adjuntos: [
          ...f.adjuntos,
          { clave, nombre: archivo.name, categoria, mime: archivo.type, tamano_bytes: archivo.size, subiendo: true },
        ],
      }));
      try {
        const r = await subir(archivo);
        setForm((f) => ({
          ...f,
          adjuntos: f.adjuntos.map((a) =>
            a.clave === clave ? { ...a, url: r.url, mime: r.mime, tamano_bytes: r.tamano_bytes, subiendo: false } : a
          ),
        }));
      } catch (e: any) {
        setForm((f) => ({ ...f, adjuntos: f.adjuntos.filter((a) => a.clave !== clave) }));
        setErrorGeneral(e.message || `No se pudo subir «${archivo.name}».`);
      }
    }
  };

  const archivoDeEstudio = async (i: number, archivo: File | undefined) => {
    if (!archivo) return;
    setErrorGeneral("");
    actualizarFila("estudios", i, { subiendo: true });
    try {
      const r = await subir(archivo);
      actualizarFila("estudios", i, {
        subiendo: false,
        archivo_url: r.url,
        archivo_mime: r.mime,
        archivo_nombre: archivo.name,
      });
    } catch (e: any) {
      actualizarFila("estudios", i, { subiendo: false });
      setErrorGeneral(e.message || "No se pudo subir el archivo del estudio.");
    }
  };

  // ---------- Guardar ----------
  const guardar = async () => {
    if (subiendo) {
      setErrorGeneral("Esperá a que terminen de subirse los archivos.");
      return;
    }
    const { errores: todos, pestana } = validar(form);
    if (Object.keys(todos).length > 0) {
      setErrores(todos);
      const primera = Math.min(...Object.values(pestana));
      setErrorGeneral(`Hay ${Object.keys(todos).length === 1 ? "un dato" : "datos"} por revisar en «${PESTANAS[primera].titulo}».`);
      irA(primera);
      return;
    }
    setGuardando(true);
    setErrorGeneral("");
    const cuerpo = {
      ...form,
      mascota_id: pet.id,
      veterinario_id: Number(form.veterinario_id),
      estudios: form.estudios.map(({ subiendo: _s, ...e }) => e),
      adjuntos: form.adjuntos.map(({ subiendo: _s, clave: _c, ...a }) => a),
    };
    try {
      const guardado = await api<EpisodioClinico>(editando ? `/api/consultas/${episodio!.id}` : "/api/consultas", {
        method: editando ? "PUT" : "POST",
        body: cuerpo,
      });
      if (!editando && crearOtro) {
        // Formulario limpio para cargar otro registro del mismo paciente
        const nuevo = { ...formularioVacio(Number(form.veterinario_id), pet), fecha: form.fecha };
        setForm(nuevo);
        setBase(JSON.stringify(nuevo));
        setErrores({});
        irA(0);
        setAviso(`Registro «${guardado.titulo}» guardado. Podés cargar el siguiente.`);
        onSaved(guardado, true);
      } else {
        onSaved(guardado, false);
      }
    } catch (e: any) {
      setErrorGeneral(e instanceof ApiError ? e.message : "No se pudo guardar el registro. Intentá nuevamente.");
    } finally {
      setGuardando(false);
    }
  };

  const esUltima = tab === PESTANAS.length - 1;
  const errorDe = (campo: string) => errores[campo] || "";
  const tieneErroresTab = (i: number) => {
    const { pestana } = validar(form);
    return Object.keys(errores).some((c) => errores[c] && pestana[c] === i);
  };
  const tipoActual = TIPOS_ATENCION.find((t) => t.valor === form.tipo);

  // Se monta en <body>: así queda por encima del encabezado fijo del sitio
  return createPortal(
    <div className="rc-fondo" role="dialog" aria-modal="true" aria-labelledby="rc-titulo" onMouseDown={(e) => e.target === e.currentTarget && cancelar()}>
      <div className="rc-modal pagina-entra">
        {/* Encabezado */}
        <div className="rc-encabezado">
          <span className="rc-icono"><ClipboardList size={24} /></span>
          <div className="flex-1 min-w-0">
            <h2 id="rc-titulo">
              {editando ? "Editar registro clínico" : "Nuevo registro clínico"} – {pet.nombre}
            </h2>
            <p>Complete la información de la atención médica y registre la evolución del paciente.</p>
          </div>
          <button type="button" className="rc-cerrar" onClick={cancelar} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>

        {/* Pestañas */}
        <div className="rc-tabs" role="tablist">
          {PESTANAS.map((p, i) => {
            const Icono = p.icono;
            return (
              <button
                key={p.clave}
                type="button"
                role="tab"
                aria-selected={tab === i}
                className={`rc-tab ${tab === i ? "activa" : ""} ${tieneErroresTab(i) ? "con-error" : ""}`}
                onClick={() => irA(i)}
              >
                <Icono size={17} />
                <span>{p.titulo}</span>
                {tieneErroresTab(i) && <span className="rc-tab-alerta" aria-label="con errores">!</span>}
              </button>
            );
          })}
        </div>

        <div className="rc-cuerpo" ref={cuerpoRef}>
          {aviso && (
            <div className="rc-aviso-ok">
              <CheckCircle2 size={16} /> {aviso}
              <button type="button" onClick={() => setAviso("")} aria-label="Cerrar aviso"><X size={14} /></button>
            </div>
          )}
          {errorGeneral && (
            <div className="alert alert-error flex items-start gap-2" role="alert">
              <AlertCircle size={16} className="shrink-0 mt-0.5" /> {errorGeneral}
            </div>
          )}

          {/* ---------- 1. Datos de la consulta + anamnesis ---------- */}
          {tab === 0 && (
            <div className="rc-seccion">
              <div className="rc-grid-2">
                <Campo etiqueta="Tipo de atención" requerido error={errorDe("tipo")}>
                  <div className="rc-select-wrap">
                    {tipoActual && <span className="rc-dot" style={{ background: tipoActual.color }} />}
                    <select value={form.tipo} onChange={(e) => set("tipo", e.target.value as ConsultaTipo)} className={`rc-input ${tipoActual ? "pl-8" : ""}`}>
                      <option value="">Seleccioná…</option>
                      {TIPOS_ATENCION.map((t) => (
                        <option key={t.valor} value={t.valor}>{t.etiqueta}</option>
                      ))}
                    </select>
                  </div>
                </Campo>
                <Campo etiqueta="Fecha y hora" requerido error={errorDe("fecha") || errorDe("hora")}>
                  <div className="grid grid-cols-[1.4fr_1fr] gap-3">
                    <input type="date" value={form.fecha} max={hoyLocal()} onChange={(e) => set("fecha", e.target.value)} className="rc-input" aria-label="Fecha" />
                    <input type="time" value={form.hora} onChange={(e) => set("hora", e.target.value)} className="rc-input" aria-label="Hora" />
                  </div>
                </Campo>
                <Campo etiqueta="Profesional responsable" requerido error={errorDe("veterinario_id")}>
                  <div className="rc-select-wrap">
                    <User size={16} className="rc-select-icono" />
                    <select value={form.veterinario_id} onChange={(e) => set("veterinario_id", e.target.value)} className="rc-input pl-9">
                      <option value="">Seleccioná…</option>
                      {vets.map((v) => (
                        <option key={v.id} value={v.id}>{v.nombre}{v.matricula ? ` (${v.matricula})` : ""}</option>
                      ))}
                    </select>
                  </div>
                </Campo>
                <Campo etiqueta="Motivo de consulta" requerido error={errorDe("motivo_consulta")}>
                  <input
                    type="text"
                    value={form.motivo_consulta}
                    onChange={(e) => set("motivo_consulta", e.target.value)}
                    className="rc-input"
                    maxLength={500}
                    placeholder="Ej.: Decaimiento, falta de apetito y dolor abdominal."
                  />
                </Campo>
              </div>

              <h3 className="rc-subtitulo"><FileText size={17} /> Anamnesis</h3>
              <div className="rc-grid-2">
                <Campo etiqueta="Síntomas informados">
                  <textarea value={form.sintomas} onChange={(e) => set("sintomas", e.target.value)} className="rc-input rc-area" placeholder="Lo que refiere el tutor: qué observó y desde cuándo." />
                </Campo>
                <Campo etiqueta="Antecedentes relevantes">
                  <textarea value={form.antecedentes} onChange={(e) => set("antecedentes", e.target.value)} className="rc-input rc-area" placeholder="Enfermedades previas, cirugías, alergias, medicación actual, vacunación." />
                </Campo>
              </div>
              <Campo etiqueta="Tiempo de evolución">
                <input type="text" value={form.tiempo_evolucion} onChange={(e) => set("tiempo_evolucion", e.target.value)} className="rc-input sm:max-w-xs" placeholder="Ej.: 24 horas, 3 días" maxLength={120} />
              </Campo>
            </div>
          )}

          {/* ---------- 2. Examen y diagnóstico ---------- */}
          {tab === 1 && (
            <div className="rc-seccion">
              <div className="rc-vitales">
                <h3><Activity size={17} /> Signos vitales <span>Opcionales, cuando corresponda</span></h3>
                <div className="rc-vitales-grid">
                  <Vital icono={<Thermometer size={16} />} etiqueta="Temperatura" unidad="°C" valor={form.temperatura} error={errorDe("temperatura")} onChange={(v) => set("temperatura", v)} placeholder="38.5" />
                  <Vital icono={<Heart size={16} />} etiqueta="FC" unidad="lpm" valor={form.frecuencia_cardiaca} error={errorDe("frecuencia_cardiaca")} onChange={(v) => set("frecuencia_cardiaca", v)} placeholder="110" />
                  <Vital icono={<Wind size={16} />} etiqueta="FR" unidad="rpm" valor={form.frecuencia_respiratoria} error={errorDe("frecuencia_respiratoria")} onChange={(v) => set("frecuencia_respiratoria", v)} placeholder="24" />
                  <Vital icono={<Droplet size={16} />} etiqueta="PA" unidad="mmHg" valor={form.presion_arterial} error={errorDe("presion_arterial")} onChange={(v) => set("presion_arterial", v)} placeholder="110/70" texto />
                  <Vital icono={<Weight size={16} />} etiqueta="Peso" unidad="kg" valor={form.peso} error={errorDe("peso")} onChange={(v) => set("peso", v)} placeholder="28.5" />
                </div>
              </div>
              <div className="rc-grid-2">
                <Campo etiqueta="Examen físico">
                  <textarea value={form.examen_fisico} onChange={(e) => set("examen_fisico", e.target.value)} className="rc-input rc-area" placeholder="Mucosas, hidratación, palpación, auscultación…" />
                </Campo>
                <Campo etiqueta="Hallazgos">
                  <textarea value={form.hallazgos} onChange={(e) => set("hallazgos", e.target.value)} className="rc-input rc-area" placeholder="Hallazgos clínicos relevantes." />
                </Campo>
              </div>
              <Campo etiqueta="Diagnóstico">
                <textarea value={form.diagnostico} onChange={(e) => set("diagnostico", e.target.value)} className="rc-input rc-area-sm" placeholder="Diagnóstico presuntivo o definitivo." />
              </Campo>
              <div className="rc-grid-2">
                <Campo etiqueta="Evolución clínica">
                  <textarea value={form.descripcion} onChange={(e) => set("descripcion", e.target.value)} className="rc-input rc-area" placeholder="Cómo evolucionó el paciente durante la atención." />
                </Campo>
                <Campo etiqueta="Observaciones">
                  <textarea value={form.observaciones} onChange={(e) => set("observaciones", e.target.value)} className="rc-input rc-area" placeholder="Otras observaciones para el equipo." />
                </Campo>
              </div>
            </div>
          )}

          {/* ---------- 3. Tratamiento e indicaciones ---------- */}
          {tab === 2 && (
            <div className="rc-seccion">
              <TablaEditable
                titulo="Recetas y tratamientos"
                icono={<Pill size={17} />}
                vacio="Sin medicamentos indicados. Este apartado puede quedar vacío."
                columnas={["Medicamento *", "Dosis *", "Vía", "Frecuencia", "Duración", "Estado", ""]}
                filas={form.recetas.map((r, i) => (
                  <tr key={i}>
                    <td data-label="Medicamento"><CeldaInput valor={r.medicamento} error={errorDe(`receta-${i}-medicamento`)} placeholder="Ej.: Cetirizina" onChange={(v) => actualizarFila("recetas", i, { medicamento: v })} /></td>
                    <td data-label="Dosis"><CeldaInput valor={r.dosis} error={errorDe(`receta-${i}-dosis`)} placeholder="1 mg/kg" onChange={(v) => actualizarFila("recetas", i, { dosis: v })} /></td>
                    <td data-label="Vía">
                      <select value={r.via} onChange={(e) => actualizarFila("recetas", i, { via: e.target.value })} className="rc-input rc-celda">
                        {VIAS.map((v) => <option key={v}>{v}</option>)}
                      </select>
                    </td>
                    <td data-label="Frecuencia"><CeldaInput valor={r.frecuencia} placeholder="Cada 12 horas" onChange={(v) => actualizarFila("recetas", i, { frecuencia: v })} /></td>
                    <td data-label="Duración"><CeldaInput valor={r.duracion} placeholder="5 días" onChange={(v) => actualizarFila("recetas", i, { duracion: v })} /></td>
                    <td data-label="Estado">
                      <select value={r.estado} onChange={(e) => actualizarFila("recetas", i, { estado: e.target.value as IndicacionEstado })} className="rc-input rc-celda">
                        {ESTADOS_INDICACION.map((s) => <option key={s.valor} value={s.valor}>{s.etiqueta}</option>)}
                      </select>
                    </td>
                    <td className="rc-quitar"><BotonQuitar onClick={() => quitarFila("recetas", i)} /></td>
                  </tr>
                ))}
                agregar="Agregar medicamento"
                onAgregar={() => set("recetas", [...form.recetas, { medicamento: "", dosis: "", via: "Oral", frecuencia: "", duracion: "", estado: "VIGENTE" }])}
              />

              <TablaEditable
                titulo="Órdenes médicas"
                icono={<ClipboardList size={17} />}
                vacio="Sin órdenes médicas. Este apartado puede quedar vacío."
                columnas={["Indicación *", "Frecuencia", "Duración", "Estado", ""]}
                filas={form.ordenes.map((o, i) => (
                  <tr key={i}>
                    <td data-label="Indicación"><CeldaInput valor={o.indicacion} error={errorDe(`orden-${i}-indicacion`)} placeholder="Ej.: Reposo y baja actividad física" onChange={(v) => actualizarFila("ordenes", i, { indicacion: v })} /></td>
                    <td data-label="Frecuencia"><CeldaInput valor={o.frecuencia} placeholder="Continua" onChange={(v) => actualizarFila("ordenes", i, { frecuencia: v })} /></td>
                    <td data-label="Duración"><CeldaInput valor={o.duracion} placeholder="7 días" onChange={(v) => actualizarFila("ordenes", i, { duracion: v })} /></td>
                    <td data-label="Estado">
                      <select value={o.estado} onChange={(e) => actualizarFila("ordenes", i, { estado: e.target.value as IndicacionEstado })} className="rc-input rc-celda">
                        {ESTADOS_INDICACION.map((s) => <option key={s.valor} value={s.valor}>{s.etiqueta}</option>)}
                      </select>
                    </td>
                    <td className="rc-quitar"><BotonQuitar onClick={() => quitarFila("ordenes", i)} /></td>
                  </tr>
                ))}
                agregar="Agregar orden"
                onAgregar={() => set("ordenes", [...form.ordenes, { indicacion: "", frecuencia: "", duracion: "", estado: "VIGENTE" }])}
              />

              <Campo etiqueta="Recomendaciones">
                <textarea value={form.recomendaciones} onChange={(e) => set("recomendaciones", e.target.value)} className="rc-input rc-area-sm" placeholder="Indicaciones para el tutor: dieta, cuidados en casa, signos de alarma." />
              </Campo>
            </div>
          )}

          {/* ---------- 4. Estudios y adjuntos ---------- */}
          {tab === 3 && (
            <div className="rc-seccion">
              <TablaEditable
                titulo="Estudios complementarios"
                icono={<Activity size={17} />}
                vacio="Sin estudios solicitados. Este apartado puede quedar vacío."
                columnas={["Estudio *", "Tipo", "Fecha", "Profesional / Área", "Estado", "Resultado / archivo", ""]}
                filas={form.estudios.map((e, i) => (
                  <tr key={e.id ?? `n${i}`}>
                    <td data-label="Estudio"><CeldaInput valor={e.nombre} error={errorDe(`estudio-${i}-nombre`)} placeholder="Ej.: Hemograma completo" onChange={(v) => actualizarFila("estudios", i, { nombre: v })} /></td>
                    <td data-label="Tipo">
                      <select value={e.tipo} onChange={(ev) => actualizarFila("estudios", i, { tipo: ev.target.value })} className="rc-input rc-celda">
                        {TIPOS_ESTUDIO.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </td>
                    <td data-label="Fecha"><input type="date" value={e.fecha} onChange={(ev) => actualizarFila("estudios", i, { fecha: ev.target.value })} className="rc-input rc-celda" /></td>
                    <td data-label="Profesional / Área"><CeldaInput valor={e.profesional_area} placeholder="Laboratorio VetAnimal" onChange={(v) => actualizarFila("estudios", i, { profesional_area: v })} /></td>
                    <td data-label="Estado">
                      <select value={e.estado} onChange={(ev) => actualizarFila("estudios", i, { estado: ev.target.value as EstudioEstado })} className="rc-input rc-celda">
                        {ESTADOS_ESTUDIO.map((s) => <option key={s.valor} value={s.valor}>{s.etiqueta}</option>)}
                      </select>
                    </td>
                    <td data-label="Resultado / archivo" className="min-w-[200px]">
                      <textarea
                        value={e.observaciones}
                        onChange={(ev) => actualizarFila("estudios", i, { observaciones: ev.target.value })}
                        className="rc-input rc-celda rc-celda-area"
                        placeholder={e.estado === "PENDIENTE" ? "Resultado pendiente" : "Resultado o informe"}
                      />
                      <div className="flex items-center gap-2 mt-1">
                        {e.subiendo ? (
                          <span className="rc-archivo-mini"><Loader2 size={13} className="animate-spin" /> Subiendo…</span>
                        ) : e.archivo_url ? (
                          <span className="rc-archivo-mini ok" title={e.archivo_nombre}>
                            <Check size={13} /> <span className="truncate max-w-[110px]">{e.archivo_nombre || "Archivo"}</span>
                            <button type="button" onClick={() => actualizarFila("estudios", i, { archivo_url: undefined, archivo_nombre: undefined, archivo_mime: undefined })} aria-label="Quitar archivo"><X size={12} /></button>
                          </span>
                        ) : (
                          <label className="rc-archivo-mini cursor-pointer">
                            <Upload size={13} /> Adjuntar archivo
                            <input type="file" className="sr-only" accept=".pdf,image/*,.doc,.docx" onChange={(ev) => archivoDeEstudio(i, ev.target.files?.[0])} />
                          </label>
                        )}
                      </div>
                    </td>
                    <td className="rc-quitar"><BotonQuitar onClick={() => quitarFila("estudios", i)} /></td>
                  </tr>
                ))}
                agregar="Agregar estudio"
                onAgregar={() =>
                  set("estudios", [
                    ...form.estudios,
                    { nombre: "", tipo: "Laboratorio", fecha: form.fecha, profesional_area: "", estado: "PENDIENTE", observaciones: "" },
                  ])
                }
              />

              <div>
                <h3 className="rc-subtitulo"><Paperclip size={17} /> Archivos adjuntos</h3>
                <label
                  className="rc-drop"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    agregarAdjuntos(e.dataTransfer.files);
                  }}
                >
                  <Upload size={22} />
                  <span><strong>Elegí archivos</strong> o arrastralos acá</span>
                  <small>Informes, radiografías, fotografías u otros documentos · PDF, imágenes o Word · hasta {MAX_ARCHIVO_MB} MB (las fotos se optimizan solas)</small>
                  <input type="file" multiple className="sr-only" accept=".pdf,image/*,.doc,.docx" onChange={(e) => { agregarAdjuntos(e.target.files); e.target.value = ""; }} />
                </label>
                {form.adjuntos.length === 0 ? (
                  <p className="rc-vacio mt-3">Sin archivos adjuntos. Este apartado puede quedar vacío.</p>
                ) : (
                  <ul className="rc-adjuntos">
                    {form.adjuntos.map((a, i) => (
                      <li key={a.clave}>
                        <span className={`rc-adj-icono ${a.mime === "application/pdf" ? "pdf" : a.mime.startsWith("image/") ? "img" : ""}`}>
                          {a.mime.startsWith("image/") ? <ImageIcon size={16} /> : <FileText size={16} />}
                        </span>
                        <span className="flex-1 min-w-0">
                          <strong className="truncate block">{a.nombre}</strong>
                          <small>{a.subiendo ? "Subiendo…" : formatTamano(a.tamano_bytes)}</small>
                        </span>
                        <select value={a.categoria} onChange={(e) => actualizarFila("adjuntos", i, { categoria: e.target.value })} className="rc-input rc-celda w-auto" aria-label="Categoría">
                          {CATEGORIAS_ADJUNTO.map((c) => <option key={c}>{c}</option>)}
                        </select>
                        {a.subiendo ? <Loader2 size={16} className="animate-spin text-brand-600" /> : <BotonQuitar onClick={() => quitarFila("adjuntos", i)} />}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* ---------- 5. Seguimiento ---------- */}
          {tab === 4 && (
            <div className="rc-seccion">
              <Campo etiqueta="Fecha sugerida del próximo control" error={errorDe("proximo_control")}>
                <input type="date" value={form.proximo_control} min={form.fecha} onChange={(e) => set("proximo_control", e.target.value)} className="rc-input sm:max-w-xs" />
              </Campo>
              <Campo etiqueta="Pautas de seguimiento">
                <textarea value={form.pautas_seguimiento} onChange={(e) => set("pautas_seguimiento", e.target.value)} className="rc-input rc-area" placeholder="Qué controlar en casa y cuándo volver antes de la fecha prevista." />
              </Campo>
              <div className="rc-resumen-guardado">
                <strong>Antes de guardar</strong>
                <ul>
                  <li>{form.recetas.length} {form.recetas.length === 1 ? "medicamento" : "medicamentos"}, {form.ordenes.length} {form.ordenes.length === 1 ? "orden médica" : "órdenes médicas"}</li>
                  <li>{form.estudios.length} {form.estudios.length === 1 ? "estudio" : "estudios"}, {form.adjuntos.length} {form.adjuntos.length === 1 ? "archivo adjunto" : "archivos adjuntos"}</li>
                  <li>El registro queda asociado a {pet.nombre}.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Pie */}
        <div className="rc-pie">
          {!editando ? (
            <label className="rc-check">
              <input type="checkbox" checked={crearOtro} onChange={(e) => setCrearOtro(e.target.checked)} />
              Crear otro registro al guardar
            </label>
          ) : null}
          <ol className="rc-pasos" aria-label="Pasos">
            {PESTANAS.map((p, i) => (
              <li key={p.clave} className={i === tab ? "activo" : i < tab ? "hecho" : ""}>
                <button type="button" onClick={() => irA(i)} aria-label={`Ir a ${p.titulo}`}>{i + 1}</button>
              </li>
            ))}
          </ol>
          <div className="rc-botones">
            <button type="button" className="btn btn-light" onClick={cancelar} disabled={guardando}>Cancelar</button>
            {tab > 0 && (
              <button type="button" className="btn btn-outline" onClick={() => irA(tab - 1)} disabled={guardando}>
                <ArrowLeft size={16} /> <span className="hidden sm:inline">Anterior</span>
              </button>
            )}
            {!esUltima && (
              <button type="button" className={editando ? "btn btn-outline" : "btn btn-primary"} onClick={siguiente}>
                Siguiente <ArrowRight size={16} />
              </button>
            )}
            {(esUltima || editando) && (
              <button type="button" className="btn btn-primary" onClick={guardar} disabled={guardando || subiendo}>
                {guardando ? <><Loader2 size={16} className="animate-spin" /> Guardando…</> : <><Check size={16} /> {editando ? "Guardar cambios" : "Guardar registro"}</>}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

// ---------------- Piezas del formulario ----------------

const Campo: React.FC<{ etiqueta: string; requerido?: boolean; error?: string; children: React.ReactNode }> = ({
  etiqueta,
  requerido,
  error,
  children,
}) => (
  <label className={`rc-campo ${error ? "con-error" : ""}`}>
    <span className="rc-label">
      {etiqueta} {requerido && <span className="text-red-600">*</span>}
    </span>
    {children}
    {error && <span className="rc-error">{error}</span>}
  </label>
);

const Vital: React.FC<{
  icono: React.ReactNode;
  etiqueta: string;
  unidad: string;
  valor: string;
  error?: string;
  placeholder: string;
  texto?: boolean;
  onChange: (v: string) => void;
}> = ({ icono, etiqueta, unidad, valor, error, placeholder, texto, onChange }) => (
  <label className={`rc-vital ${error ? "con-error" : ""}`}>
    <span className="rc-label">{etiqueta}</span>
    <span className="rc-vital-input">
      {icono}
      <input
        type="text"
        inputMode={texto ? "text" : "decimal"}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <em>{unidad}</em>
    </span>
    {error && <span className="rc-error">{error}</span>}
  </label>
);

const TablaEditable: React.FC<{
  titulo: string;
  icono: React.ReactNode;
  vacio: string;
  columnas: string[];
  filas: React.ReactNode[];
  agregar: string;
  onAgregar: () => void;
}> = ({ titulo, icono, vacio, columnas, filas, agregar, onAgregar }) => (
  <div>
    <div className="flex items-center justify-between gap-3 mb-2">
      <h3 className="rc-subtitulo m-0">{icono} {titulo}</h3>
      <button type="button" className="btn btn-outline btn-sm" onClick={onAgregar}>
        <Plus size={14} /> {agregar}
      </button>
    </div>
    {filas.length === 0 ? (
      <p className="rc-vacio">{vacio}</p>
    ) : (
      <div className="rc-tabla-wrap">
        <table className="rc-tabla">
          <thead>
            <tr>{columnas.map((c, i) => <th key={i}>{c}</th>)}</tr>
          </thead>
          <tbody>{filas}</tbody>
        </table>
      </div>
    )}
  </div>
);

const CeldaInput: React.FC<{ valor: string; placeholder?: string; error?: string; onChange: (v: string) => void }> = ({
  valor,
  placeholder,
  error,
  onChange,
}) => (
  <>
    <input type="text" value={valor} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`rc-input rc-celda ${error ? "border-red-400" : ""}`} />
    {error && <span className="rc-error">{error}</span>}
  </>
);

const BotonQuitar: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button type="button" className="rc-btn-quitar" onClick={onClick} aria-label="Quitar fila" title="Quitar">
    <Trash2 size={15} />
  </button>
);

