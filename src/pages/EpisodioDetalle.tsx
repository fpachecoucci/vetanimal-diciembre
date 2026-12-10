import React, { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  Clock3,
  Droplet,
  FileText,
  FlaskConical,
  Heart,
  Home,
  Image as ImageIcon,
  Paperclip,
  PawPrint,
  Pencil,
  Pill,
  Ruler,
  Scale,
  Stethoscope,
  Thermometer,
  User,
  Wind,
} from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { Cargando } from "../components/Cargando";
import { RadiografiaViewerModal } from "../components/RadiografiaViewerModal";
import { RegistroClinicoModal } from "../components/RegistroClinicoModal";
import { formatEdad, formatFecha, formatTamano } from "../format";
import { ESTADOS_ESTUDIO, ESTADOS_INDICACION, TIPOS_ATENCION, etiquetaTipo } from "../historia";
import { EpisodioClinico, Estudio } from "../types";

interface Props {
  id: number;
  navigate: (path: string) => void;
}

const FOTO_PERRO = "https://images.unsplash.com/photo-1552053831-71594a27632d?w=500&q=80";
const FOTO_GATO = "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&q=80";

const etiquetaEstado = (estado?: string) =>
  [...ESTADOS_ESTUDIO, ...ESTADOS_INDICACION].find((e) => e.valor === estado)?.etiqueta ?? estado ?? "";

export const EpisodioDetalle: React.FC<Props> = ({ id, navigate }) => {
  const { user } = useAuth();
  const esPersonal = user?.rol === "veterinario";
  const [episodio, setEpisodio] = useState<EpisodioClinico | null>(null);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(false);
  const [viendoEstudio, setViendoEstudio] = useState<Estudio | null>(null);
  const [aviso, setAviso] = useState("");

  const cargar = () => {
    setError("");
    api<EpisodioClinico>(`/api/consultas/${id}`)
      .then(setEpisodio)
      .catch((e) => setError(e.message || "No se pudo cargar el episodio."));
  };
  useEffect(cargar, [id]);

  const volver = () => navigate(`/historial?mascota_id=${episodio?.mascota_id ?? ""}`);

  if (error) {
    return (
      <div className="container section">
        <div className="empty-state">
          <FileText size={36} className="mx-auto mb-3 text-slate-300" />
          <h2 className="mb-2">No pudimos mostrar el episodio</h2>
          <p className="mb-6">{error}</p>
          <button className="btn btn-primary" onClick={() => navigate("/historial")}>
            <ArrowLeft size={16} /> Volver a historia clínica
          </button>
        </div>
      </div>
    );
  }
  if (!episodio) return <Cargando tamano="pagina" texto="Cargando episodio..." />;

  const m = episodio.mascota;
  const tipo = TIPOS_ATENCION.find((t) => t.valor === episodio.tipo);
  const tieneVitales = [episodio.temperatura, episodio.frecuencia_cardiaca, episodio.frecuencia_respiratoria, episodio.presion_arterial].some(
    (v) => v !== null && v !== undefined && v !== ""
  );
  const tempAlterada = episodio.temperatura != null && (episodio.temperatura > 39.1 || episodio.temperatura < 37.5);

  const abrirResultado = (e: Estudio) => {
    if (e.resultado_url && e.resultado_url !== "#") window.open(e.resultado_url, "_blank", "noopener");
    else setViendoEstudio(e);
  };

  return (
    <div className="container section ep-pagina">
      {/* Ruta contextual */}
      <nav className="ep-breadcrumb" aria-label="Ruta">
        <button type="button" onClick={() => navigate("/")} aria-label="Inicio"><Home size={16} /></button>
        <ChevronRight size={14} />
        <button type="button" onClick={() => navigate("/historial")}>Historia clínica</button>
        <ChevronRight size={14} />
        <button type="button" onClick={volver}>{m?.nombre ?? "Paciente"}</button>
        <ChevronRight size={14} />
        <span aria-current="page">Episodio clínico</span>
      </nav>

      {/* Encabezado */}
      <div className="ep-encabezado">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <h1>Detalle del episodio</h1>
          <span className="ep-sep" aria-hidden />
          <span className="ep-fecha"><CalendarDays size={18} /> {formatFecha(episodio.fecha)}{episodio.hora ? ` · ${episodio.hora} hs` : ""}</span>
          <span className="ep-tipo" style={{ color: tipo?.color, borderColor: `${tipo?.color}55`, background: `${tipo?.color}12` }}>
            <i style={{ background: tipo?.color }} /> {episodio.tipo}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline" onClick={volver}>
            <ArrowLeft size={16} /> Volver a historia clínica
          </button>
          {esPersonal && m && (
            <button type="button" className="btn btn-primary" onClick={() => setEditando(true)}>
              <Pencil size={16} /> Editar registro
            </button>
          )}
        </div>
      </div>

      {aviso && (
        <div className="alert alert-success flex items-center gap-2" role="status">
          <Check size={16} /> {aviso}
        </div>
      )}

      {/* Paciente */}
      {m && (
        <section className="ep-paciente" aria-label="Paciente">
          <img src={m.foto || (m.especie === "Gato" ? FOTO_GATO : FOTO_PERRO)} alt={m.nombre} />
          <div className="ep-paciente-nombre">
            <strong>{m.nombre}</strong>
            <span className="ep-especie"><PawPrint size={14} /> {m.especie}</span>
          </div>
          <DatoPaciente icono={<Ruler size={18} />} etiqueta="Raza" valor={m.raza || "No especificada"} />
          <DatoPaciente icono={<CalendarDays size={18} />} etiqueta="Edad" valor={formatEdad(m.edad) || "—"} />
          <DatoPaciente icono={<Scale size={18} />} etiqueta="Peso" valor={episodio.peso ? `${episodio.peso} kg` : m.peso ? `${m.peso} kg` : "—"} />
          {esPersonal && m.dueno && <DatoPaciente icono={<User size={18} />} etiqueta="Tutor" valor={m.dueno} />}
        </section>
      )}

      <div className="ep-grid-2">
        {/* Datos de atención */}
        <Bloque icono={<Stethoscope size={20} />} titulo="Datos de atención">
          <dl className="ep-dl">
            <dt>Profesional:</dt>
            <dd>{episodio.vet_nombre}{episodio.vet_matricula ? ` · ${episodio.vet_matricula}` : ""}</dd>
            <dt>Fecha y hora:</dt>
            <dd>{formatFecha(episodio.fecha)}{episodio.hora ? ` · ${episodio.hora} hs` : ""}</dd>
            <dt>Tipo de atención:</dt>
            <dd>{etiquetaTipo(episodio.tipo)}</dd>
            <dt>Motivo de consulta:</dt>
            <dd>{episodio.motivo_consulta || episodio.titulo}</dd>
            <dt>Diagnóstico:</dt>
            <dd>{episodio.diagnostico || <span className="ep-vacio-inline">Sin diagnóstico registrado</span>}</dd>
          </dl>
          <h4 className="ep-mini-titulo"><Activity size={15} /> Signos vitales:</h4>
          {tieneVitales ? (
            <div className="ep-vitales">
              <Vital icono={<Thermometer size={18} />} etiqueta="T°" valor={episodio.temperatura != null ? `${String(episodio.temperatura).replace(".", ",")} °C` : "—"} alerta={tempAlterada} />
              <Vital icono={<Heart size={18} />} etiqueta="FC" valor={episodio.frecuencia_cardiaca != null ? `${episodio.frecuencia_cardiaca} lpm` : "—"} />
              <Vital icono={<Wind size={18} />} etiqueta="FR" valor={episodio.frecuencia_respiratoria != null ? `${episodio.frecuencia_respiratoria} rpm` : "—"} />
              <Vital icono={<Droplet size={18} />} etiqueta="PA" valor={episodio.presion_arterial ? `${episodio.presion_arterial} mmHg` : "—"} />
            </div>
          ) : (
            <p className="ep-vacio">No se registraron signos vitales en esta atención.</p>
          )}
        </Bloque>

        {/* Evolución y observaciones */}
        <Bloque icono={<FileText size={20} />} titulo="Evolución y observaciones">
          {[
            ["Síntomas informados", episodio.sintomas],
            ["Antecedentes", episodio.antecedentes],
            ["Tiempo de evolución", episodio.tiempo_evolucion],
            ["Examen físico", episodio.examen_fisico],
            ["Hallazgos", episodio.hallazgos],
            ["Evolución clínica", episodio.descripcion],
            ["Observaciones", episodio.observaciones],
          ].filter(([, v]) => v && String(v).trim()).length === 0 ? (
            <p className="ep-vacio">No se registró anamnesis ni evolución para este episodio.</p>
          ) : (
            <div className="ep-textos">
              {[
                ["Síntomas informados", episodio.sintomas],
                ["Antecedentes", episodio.antecedentes],
                ["Tiempo de evolución", episodio.tiempo_evolucion],
                ["Examen físico", episodio.examen_fisico],
                ["Hallazgos", episodio.hallazgos],
                ["Evolución clínica", episodio.descripcion],
                ["Observaciones", episodio.observaciones],
              ]
                .filter(([, v]) => v && String(v).trim())
                .map(([titulo, texto]) => (
                  <div key={titulo as string}>
                    <h4>{titulo}</h4>
                    <p>{texto}</p>
                  </div>
                ))}
            </div>
          )}
        </Bloque>
      </div>

      {/* Estudios complementarios */}
      <Bloque icono={<FlaskConical size={20} />} titulo="Estudios complementarios" cantidad={episodio.estudios.length}>
        {episodio.estudios.length === 0 ? (
          <p className="ep-vacio">Este episodio no tiene estudios complementarios asociados.</p>
        ) : (
          <div className="ep-tabla-wrap">
            <table className="ep-tabla">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Estudio</th>
                  <th>Profesional / Área</th>
                  <th>Estado</th>
                  <th>Archivo</th>
                </tr>
              </thead>
              <tbody>
                {episodio.estudios.map((e) => {
                  const tieneResultado = Boolean(e.imagen_url || (e.resultado_url && e.resultado_url !== "#") || e.observaciones);
                  return (
                    <tr key={e.id}>
                      <td data-label="Fecha">{formatFecha(e.fecha)}</td>
                      <td data-label="Estudio">
                        <strong>{e.nombre}</strong>
                        {e.tipo && <small className="block text-slate-500">{e.tipo}</small>}
                      </td>
                      <td data-label="Profesional / Área">{e.profesional_area || e.institucion || "—"}</td>
                      <td data-label="Estado"><EstadoBadge estado={e.estado || "FINALIZADO"} /></td>
                      <td data-label="Archivo">
                        {tieneResultado ? (
                          <button type="button" className="ep-link" onClick={() => abrirResultado(e)}>
                            <FileText size={15} className="text-red-500" /> Ver resultado
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Resultado pendiente</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Bloque>

      <div className="ep-grid-2">
        <Bloque icono={<ClipboardList size={20} />} titulo="Órdenes médicas" cantidad={episodio.ordenes.length}>
          {episodio.ordenes.length === 0 ? (
            <p className="ep-vacio">Sin órdenes médicas para este episodio.</p>
          ) : (
            <div className="ep-tabla-wrap">
              <table className="ep-tabla">
                <thead>
                  <tr>
                    <th>Indicación</th>
                    <th>Frecuencia</th>
                    <th>Duración</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {episodio.ordenes.map((o) => (
                    <tr key={o.id}>
                      <td data-label="Indicación">{o.indicacion}</td>
                      <td data-label="Frecuencia">{o.frecuencia || "—"}</td>
                      <td data-label="Duración">{o.duracion || "—"}</td>
                      <td data-label="Estado"><EstadoBadge estado={o.estado} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Bloque>

        <Bloque icono={<Pill size={20} />} titulo="Recetas y tratamientos" cantidad={episodio.recetas.length}>
          {episodio.recetas.length === 0 ? (
            <p className="ep-vacio">Sin recetas ni tratamientos para este episodio.</p>
          ) : (
            <div className="ep-tabla-wrap">
              <table className="ep-tabla">
                <thead>
                  <tr>
                    <th>Medicamento</th>
                    <th>Dosis</th>
                    <th>Vía</th>
                    <th>Frecuencia</th>
                    <th>Duración</th>
                  </tr>
                </thead>
                <tbody>
                  {episodio.recetas.map((r) => (
                    <tr key={r.id}>
                      <td data-label="Medicamento">
                        {r.medicamento}
                        {r.estado !== "VIGENTE" && <small className="block text-slate-500">{etiquetaEstado(r.estado)}</small>}
                      </td>
                      <td data-label="Dosis">{r.dosis}</td>
                      <td data-label="Vía">{r.via}</td>
                      <td data-label="Frecuencia">{r.frecuencia || "—"}</td>
                      <td data-label="Duración">{r.duracion || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Bloque>
      </div>

      {(episodio.recomendaciones || episodio.proximo_control || episodio.pautas_seguimiento) && (
        <Bloque icono={<CalendarClock size={20} />} titulo="Indicaciones y seguimiento">
          <div className="ep-seguimiento">
            {episodio.proximo_control && (
              <div className="ep-proximo">
                <Clock3 size={18} />
                <span>
                  <small>Próximo control sugerido</small>
                  <strong>{formatFecha(episodio.proximo_control)}</strong>
                </span>
              </div>
            )}
            <div className="ep-textos flex-1">
              {episodio.recomendaciones && (
                <div>
                  <h4>Recomendaciones</h4>
                  <p>{episodio.recomendaciones}</p>
                </div>
              )}
              {episodio.pautas_seguimiento && (
                <div>
                  <h4>Pautas de seguimiento</h4>
                  <p>{episodio.pautas_seguimiento}</p>
                </div>
              )}
            </div>
          </div>
        </Bloque>
      )}

      {/* Archivos adjuntos */}
      <Bloque icono={<Paperclip size={20} />} titulo="Archivos adjuntos" cantidad={episodio.adjuntos.length}>
        {episodio.adjuntos.length === 0 ? (
          <p className="ep-vacio">Este episodio no tiene archivos adjuntos.</p>
        ) : (
          <div className="ep-adjuntos">
            {episodio.adjuntos.map((a) => {
              const esImagen = a.mime.startsWith("image/");
              const esPdf = a.mime === "application/pdf";
              return (
                <a key={a.id} href={a.url} target="_blank" rel="noreferrer" className="ep-adjunto" title={`Abrir ${a.nombre}`}>
                  <span className={`ep-adjunto-icono ${esPdf ? "pdf" : esImagen ? "img" : ""}`}>
                    {esImagen ? <ImageIcon size={20} /> : esPdf ? "PDF" : <FileText size={20} />}
                  </span>
                  <span className="min-w-0">
                    <strong className="truncate block">{a.nombre}</strong>
                    <small>{a.categoria} · {formatTamano(a.tamano_bytes)}</small>
                  </span>
                </a>
              );
            })}
          </div>
        )}
      </Bloque>

      <p className="text-xs text-slate-400 mt-4">
        Registrado el {formatFecha(episodio.creado_en)}
        {episodio.actualizado_en ? ` · Última modificación: ${formatFecha(episodio.actualizado_en)}` : ""}
      </p>

      {editando && m && (
        <RegistroClinicoModal
          pet={m}
          episodio={episodio}
          onClose={() => setEditando(false)}
          onSaved={(actualizado) => {
            setEditando(false);
            setEpisodio({ ...actualizado, mascota: m });
            setAviso("Los cambios del registro se guardaron.");
            setTimeout(() => setAviso(""), 5000);
          }}
        />
      )}

      {viendoEstudio && <RadiografiaViewerModal estudio={viendoEstudio} pet={m} onClose={() => setViendoEstudio(null)} />}
    </div>
  );
};

const Bloque: React.FC<{ icono: React.ReactNode; titulo: string; cantidad?: number; children: React.ReactNode }> = ({
  icono,
  titulo,
  cantidad,
  children,
}) => (
  <section className="ep-bloque">
    <h2>
      <span className="ep-bloque-icono">{icono}</span> {titulo}
      {cantidad !== undefined && cantidad > 0 && <span className="ep-cantidad">{cantidad}</span>}
    </h2>
    {children}
  </section>
);

const DatoPaciente: React.FC<{ icono: React.ReactNode; etiqueta: string; valor: string }> = ({ icono, etiqueta, valor }) => (
  <div className="ep-dato">
    {icono}
    <span>
      <small>{etiqueta}</small>
      <strong>{valor}</strong>
    </span>
  </div>
);

const Vital: React.FC<{ icono: React.ReactNode; etiqueta: string; valor: string; alerta?: boolean }> = ({ icono, etiqueta, valor, alerta }) => (
  <div className={`ep-vital ${alerta ? "alerta" : ""}`}>
    {icono}
    <span>
      <small>{etiqueta}</small>
      <strong>{valor}</strong>
    </span>
  </div>
);

const EstadoBadge: React.FC<{ estado: string }> = ({ estado }) => {
  const clase =
    estado === "FINALIZADO" || estado === "VIGENTE" ? "ok" : estado === "PENDIENTE" || estado === "EN_CURSO" ? "pend" : "gris";
  return (
    <span className={`ep-estado ${clase}`}>
      {clase === "ok" ? <Check size={12} /> : clase === "pend" ? <Clock3 size={12} /> : null}
      {etiquetaEstado(estado).toUpperCase()}
    </span>
  );
};
