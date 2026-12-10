import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  BusquedaPacientes,
  FichaPaciente,
  HorarioDia,
  PacienteResultado,
  Pet,
  Sede,
  Service,
  Turno,
} from "../types";
import { Cargando } from "../components/Cargando";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bone,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCheck,
  FileText,
  FlaskConical,
  Heart,
  Info,
  MapPin,
  PawPrint,
  Pencil,
  RotateCcw,
  Scan,
  Scissors,
  Search,
  SlidersHorizontal,
  Stethoscope,
  Syringe,
  User,
  X,
} from "lucide-react";
import { api, ApiError } from "../api";
import { formatDni, formatEdad, formatFecha, formatFechaTitulo, formatPrecio, hoyLocal } from "../format";

interface BookingWizardProps {
  navigate: (path: string) => void;
}

const FOTO_PERRO = "https://images.unsplash.com/photo-1552053831-71594a27632d?w=200&q=80";
const FOTO_GATO = "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&q=80";
const fotoMascota = (m?: { foto?: string; especie?: string } | null) =>
  m?.foto || (m?.especie === "Gato" ? FOTO_GATO : FOTO_PERRO);

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const DIAS_SEMANA = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"];

const ETAPAS = ["Paciente y servicio", "Fecha, horario y sede", "Confirmación"];

const iconoServicio = (icono: string, size = 20) => {
  switch (icono) {
    case "heart":
      return <Heart size={size} />;
    case "scalpel":
      return <Scissors size={size} />;
    case "flask":
      return <FlaskConical size={size} />;
    case "syringe":
      return <Syringe size={size} />;
    case "heart-pulse":
    case "activity":
      return <Activity size={size} />;
    case "scan":
      return <Scan size={size} />;
    case "bone":
      return <Bone size={size} />;
    default:
      return <Stethoscope size={size} />;
  }
};

const duracionServicio = (s: Service) =>
  s.duracion_variable ? `Según estudio (aprox. ${s.duracion_min} min)` : `${s.duracion_min} minutos`;

const especieRazaEdad = (m: { especie?: string; raza?: string; edad?: number }) =>
  [m.especie, m.raza, formatEdad(m.edad)].filter(Boolean).join(" · ");

const mesDe = (fecha: string) => fecha.substring(0, 7);
const mesActual = () => hoyLocal().substring(0, 7);
const sumarMes = (mes: string, delta: number) => {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

type CampoBusqueda = "todo" | "mascota" | "tutor" | "dni";

export const BookingWizard: React.FC<BookingWizardProps> = ({ navigate }) => {
  const { user } = useAuth();
  const esPersonal = user?.rol === "veterinario";
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");

  // ---------- Etapa 1: búsqueda del paciente ----------
  const [busqueda, setBusqueda] = useState("");
  const [campo, setCampo] = useState<CampoBusqueda>("todo");
  const [especie, setEspecie] = useState("");
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [resultados, setResultados] = useState<PacienteResultado[]>([]);
  const [totalResultados, setTotalResultados] = useState(0);
  const [buscando, setBuscando] = useState(false);
  const [errorBusqueda, setErrorBusqueda] = useState("");
  const [busquedaHecha, setBusquedaHecha] = useState("");
  const pedidoActual = useRef(0);

  // Un cliente tiene pocas mascotas: se le ofrecen como accesos rápidos (no es un listado masivo)
  const [misMascotas, setMisMascotas] = useState<Pet[]>([]);

  const [ficha, setFicha] = useState<FichaPaciente | null>(null);
  const [cargandoFicha, setCargandoFicha] = useState(false);

  // ---------- Etapa 1: servicio ----------
  const [services, setServices] = useState<Service[]>([]);
  const [errorServicios, setErrorServicios] = useState("");
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [sintomasObservados, setSintomasObservados] = useState("");
  const [tieneEstudiosPrevios, setTieneEstudiosPrevios] = useState(false);

  // ---------- Etapa 2: fecha, horario y sede ----------
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [cargandoSedes, setCargandoSedes] = useState(false);
  const [sedeId, setSedeId] = useState<number | null>(null);
  const [mes, setMes] = useState(mesActual());
  const [diasDisponibles, setDiasDisponibles] = useState<Set<string>>(new Set());
  const [cargandoDias, setCargandoDias] = useState(false);
  const [fecha, setFecha] = useState("");
  const [horarios, setHorarios] = useState<HorarioDia[]>([]);
  const [cargandoHorarios, setCargandoHorarios] = useState(false);
  const [hora, setHora] = useState("");
  const [avisoEtapa2, setAvisoEtapa2] = useState("");
  const [errorEtapa2, setErrorEtapa2] = useState("");

  // ---------- Etapa 3 ----------
  const [notas, setNotas] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [horarioTomado, setHorarioTomado] = useState(false);
  const [confirmedTurno, setConfirmedTurno] = useState<Turno | null>(null);

  const servicio = services.find((s) => s.id === serviceId) || null;
  const sede = sedes.find((s) => s.id === sedeId) || null;
  const esEspecializado = servicio?.categoria === "especializado";

  // Carga inicial: catálogo, mascotas propias (cliente) y paciente preseleccionado por URL
  useEffect(() => {
    if (!user) return;
    api<Service[]>("/api/services")
      .then(setServices)
      .catch((e) => setErrorServicios(e.message || "No se pudo cargar el catálogo de servicios."));
    if (!esPersonal) {
      api<Pet[]>("/api/pets").then(setMisMascotas).catch(() => {});
    }
    const params = new URLSearchParams(window.location.search);
    const preseleccion = Number(params.get("mascota_id"));
    if (preseleccion) elegirPaciente(preseleccion);
  }, [user]);

  // ---------- Búsqueda ----------
  const textoValido = (q: string) => {
    const t = q.trim();
    const digitos = t.replace(/[.\s-]/g, "");
    if (campo === "dni") return /^\d{3,}$/.test(digitos);
    return t.length >= 2;
  };

  const buscar = async (q = busqueda) => {
    const t = q.trim();
    if (!textoValido(t)) {
      setErrorBusqueda(campo === "dni" ? "Para buscar por DNI ingresá al menos 3 números." : "Escribí al menos 2 letras o números.");
      return;
    }
    const id = ++pedidoActual.current;
    setBuscando(true);
    setErrorBusqueda("");
    try {
      const params = new URLSearchParams({ q: t, campo });
      if (especie) params.set("especie", especie);
      const data = await api<BusquedaPacientes>(`/api/pacientes/buscar?${params}`);
      if (id !== pedidoActual.current) return; // llegó una búsqueda más nueva
      setResultados(data.resultados);
      setTotalResultados(data.total);
      setBusquedaHecha(t);
    } catch (e: any) {
      if (id !== pedidoActual.current) return;
      setResultados([]);
      setTotalResultados(0);
      setBusquedaHecha(t);
      setErrorBusqueda(e.message || "No se pudo realizar la búsqueda. Intentá nuevamente.");
    } finally {
      if (id === pedidoActual.current) setBuscando(false);
    }
  };

  // Búsqueda dinámica mientras se escribe (con una pequeña espera)
  useEffect(() => {
    const t = busqueda.trim();
    if (!t) {
      pedidoActual.current++;
      setResultados([]);
      setTotalResultados(0);
      setBusquedaHecha("");
      setErrorBusqueda("");
      setBuscando(false);
      return;
    }
    if (!textoValido(t)) return;
    const timer = setTimeout(() => buscar(t), 350);
    return () => clearTimeout(timer);
  }, [busqueda, campo, especie]);

  const limpiarBusqueda = () => {
    setBusqueda("");
    setCampo("todo");
    setEspecie("");
  };

  const elegirPaciente = async (mascotaId: number) => {
    setCargandoFicha(true);
    setError("");
    try {
      const data = await api<FichaPaciente>(`/api/pacientes/${mascotaId}/ficha`);
      setFicha(data);
    } catch (e: any) {
      setError(e.message || "No se pudo cargar el paciente elegido.");
    } finally {
      setCargandoFicha(false);
    }
  };

  const cambiarPaciente = () => {
    setFicha(null);
    setServiceId(null);
  };

  const continuarEtapa1 = () => {
    if (!ficha) return setError("Buscá y seleccioná al paciente para continuar.");
    if (!servicio) return setError(`Elegí el tipo de atención para ${ficha.nombre}.`);
    setError("");
    setStep(2);
    window.scrollTo(0, 0);
  };

  // ---------- Etapa 2 ----------
  // Sedes para el servicio elegido (y, si hay fecha, cuántos horarios libres tiene cada una)
  useEffect(() => {
    if (step !== 2 || !servicio) return;
    setCargandoSedes(true);
    const params = new URLSearchParams({ servicio_id: String(servicio.id) });
    if (fecha) params.set("fecha", fecha);
    api<Sede[]>(`/api/sedes?${params}`)
      .then((data) => {
        setSedes(data);
        setSedeId((actual) => {
          if (actual && data.some((s) => s.id === actual && s.ofrece_servicio)) return actual;
          return data.find((s) => s.ofrece_servicio)?.id ?? null;
        });
      })
      .catch((e) => setErrorEtapa2(e.message || "No se pudieron cargar las sedes."))
      .finally(() => setCargandoSedes(false));
  }, [step, servicio?.id, fecha]);

  // Días disponibles del mes para servicio + sede
  useEffect(() => {
    if (step !== 2 || !servicio || !sedeId) return;
    let vigente = true;
    setCargandoDias(true);
    api<{ dias: string[] }>(`/api/turnos/dias-disponibles?mes=${mes}&servicio_id=${servicio.id}&sede_id=${sedeId}`)
      .then((data) => vigente && setDiasDisponibles(new Set(data.dias)))
      .catch((e) => vigente && (setDiasDisponibles(new Set()), setErrorEtapa2(e.message)))
      .finally(() => vigente && setCargandoDias(false));
    return () => {
      vigente = false;
    };
  }, [step, servicio?.id, sedeId, mes]);

  // Horarios del día elegido en la sede elegida. Si cambia la sede se conserva la fecha;
  // el horario solo se borra si en la nueva sede ya no está libre.
  const cargarHorarios = () => {
    if (!servicio || !sedeId || !fecha) {
      setHorarios([]);
      return () => {};
    }
    let vigente = true;
    setCargandoHorarios(true);
    api<HorarioDia[]>(`/api/turnos/horarios?fecha=${fecha}&servicio_id=${servicio.id}&sede_id=${sedeId}`)
      .then((data) => {
        if (!vigente) return;
        setHorarios(data);
        setHora((actual) => {
          if (actual && !data.some((h) => h.hora === actual && h.disponible)) {
            setAvisoEtapa2(`El horario de las ${actual} hs no está disponible en esta sede. Elegí otro horario.`);
            return "";
          }
          return actual;
        });
      })
      .catch((e) => vigente && (setHorarios([]), setErrorEtapa2(e.message)))
      .finally(() => vigente && setCargandoHorarios(false));
    return () => {
      vigente = false;
    };
  };
  useEffect(() => {
    if (step !== 2) return;
    return cargarHorarios();
  }, [step, servicio?.id, sedeId, fecha]);

  const elegirSede = (s: Sede) => {
    if (!s.ofrece_servicio) return;
    setAvisoEtapa2("");
    setErrorEtapa2("");
    setSedeId(s.id);
  };

  const elegirFecha = (f: string) => {
    setAvisoEtapa2("");
    setErrorEtapa2("");
    setFecha(f);
    setHora("");
  };

  const continuarEtapa2 = () => {
    if (!sedeId) return setErrorEtapa2("Elegí la sede de atención.");
    if (!fecha) return setErrorEtapa2("Elegí una fecha disponible en el calendario.");
    if (!hora) return setErrorEtapa2("Elegí un horario disponible.");
    setErrorEtapa2("");
    setHorarioTomado(false);
    setStep(3);
    window.scrollTo(0, 0);
  };

  // ---------- Etapa 3 ----------
  const confirmar = async () => {
    if (!ficha || !servicio || !sedeId || !fecha || !hora) return;
    setSubmitting(true);
    setError("");
    setHorarioTomado(false);
    try {
      const data = await api<Turno>("/api/turnos", {
        method: "POST",
        body: {
          mascota_id: ficha.id,
          tutor_id: ficha.tutor.id,
          servicio_id: servicio.id,
          sede_id: sedeId,
          fecha,
          hora,
          notas: notas.trim(),
          sintomas_observados: esEspecializado ? sintomasObservados : "",
          tiene_estudios_previos: esEspecializado ? tieneEstudiosPrevios : false,
        },
      });
      // Solo se muestra el éxito cuando el servidor confirmó que la reserva quedó registrada
      setConfirmedTurno(data);
      window.scrollTo(0, 0);
    } catch (e: any) {
      const ocupado = e instanceof ApiError && e.status === 409;
      setHorarioTomado(ocupado);
      setError(
        ocupado
          ? `Otro paciente acaba de reservar las ${hora} hs. Tu turno no se registró: elegí otro horario.`
          : e.message || "No se pudo registrar el turno. Intentá nuevamente."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const elegirOtroHorario = () => {
    setHora("");
    setError("");
    setHorarioTomado(false);
    setStep(2);
    cargarHorarios();
  };

  const reiniciar = () => {
    setConfirmedTurno(null);
    setStep(1);
    setFicha(null);
    setServiceId(null);
    setFecha("");
    setHora("");
    setNotas("");
    setSintomasObservados("");
    setTieneEstudiosPrevios(false);
    limpiarBusqueda();
  };

  const serviciosPorCategoria = useMemo(
    () => [
      { clave: "general", titulo: "Consultas generales", items: services.filter((s) => s.categoria !== "especializado") },
      {
        clave: "especializado",
        titulo: "Estudios y atenciones especializadas",
        items: services.filter((s) => s.categoria === "especializado"),
      },
    ].filter((g) => g.items.length > 0),
    [services]
  );

  // ================= RENDER =================

  if (confirmedTurno) {
    return (
      <ReservaExitosa
        turno={confirmedTurno}
        esPersonal={esPersonal}
        navigate={navigate}
        onOtro={reiniciar}
        duracion={servicio ? duracionServicio(servicio) : ""}
      />
    );
  }

  return (
    <div className="wizard-page bk-page">
      <Stepper step={step} onIr={(n) => n < step && setStep(n)} />

      {/* ============ ETAPA 1 ============ */}
      {step === 1 && (
        <div key="paso-1" className="pagina-entra bk-contenedor">
          <EncabezadoEtapa
            icono={<Search size={22} />}
            titulo="Buscar paciente"
            subtitulo={
              esPersonal
                ? "Encontrá la mascota para la que necesitás reservar un turno."
                : "Buscá a tu mascota para reservarle un turno."
            }
          />

          {error && <div className="alert alert-error" role="alert">{error}</div>}

          <div className="bk-card">
            <form
              className="flex flex-col sm:flex-row gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                buscar();
              }}
              role="search"
            >
              <label className="bk-search flex-1">
                <Search size={18} className="text-slate-400 shrink-0" />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder={
                    esPersonal
                      ? "Buscar por nombre de mascota, DNI o nombre del tutor"
                      : "Buscar por nombre de tu mascota"
                  }
                  aria-label="Buscar paciente"
                  autoFocus
                />
                {busqueda && (
                  <button type="button" onClick={limpiarBusqueda} className="bk-icon-btn" aria-label="Limpiar búsqueda">
                    <X size={16} />
                  </button>
                )}
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMostrarFiltros((v) => !v)}
                  className={`btn btn-light ${mostrarFiltros || campo !== "todo" || especie ? "bk-filtro-activo" : ""}`}
                  aria-expanded={mostrarFiltros}
                >
                  <SlidersHorizontal size={16} />
                  <span>Filtrar</span>
                </button>
                <button type="submit" className="btn btn-primary">
                  <Search size={16} />
                  <span>Buscar</span>
                </button>
              </div>
            </form>

            {mostrarFiltros && (
              <div className="bk-filtros pagina-entra">
                {esPersonal && (
                  <div>
                    <span className="bk-filtro-label">Buscar por</span>
                    <div className="bk-chips">
                      {([
                        ["todo", "Todo"],
                        ["mascota", "Mascota"],
                        ["tutor", "Nombre del tutor"],
                        ["dni", "DNI del tutor"],
                      ] as const).map(([valor, etiqueta]) => (
                        <button
                          key={valor}
                          type="button"
                          className={`bk-chip ${campo === valor ? "activo" : ""}`}
                          onClick={() => setCampo(valor)}
                        >
                          {etiqueta}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <span className="bk-filtro-label">Especie</span>
                  <div className="bk-chips">
                    {[
                      ["", "Todas"],
                      ["Perro", "Perro"],
                      ["Gato", "Gato"],
                      ["Otro", "Otras"],
                    ].map(([valor, etiqueta]) => (
                      <button
                        key={valor}
                        type="button"
                        className={`bk-chip ${especie === valor ? "activo" : ""}`}
                        onClick={() => setEspecie(valor)}
                      >
                        {etiqueta}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Resultados */}
            <div className="mt-5" aria-live="polite">
              {buscando ? (
                <Cargando texto="Buscando pacientes..." />
              ) : errorBusqueda && busqueda.trim() ? (
                <div className="bk-estado bk-estado-error">
                  <AlertCircle size={20} />
                  <div>
                    <strong>{errorBusqueda}</strong>
                    <button type="button" className="bk-link" onClick={() => buscar()}>
                      Reintentar
                    </button>
                  </div>
                </div>
              ) : busquedaHecha && resultados.length === 0 ? (
                <div className="bk-estado">
                  <Search size={28} className="text-slate-300" />
                  <strong>No encontramos pacientes para «{busquedaHecha}»</strong>
                  <p>
                    {esPersonal
                      ? "Revisá cómo está escrito o buscá por otro dato: nombre de la mascota, nombre o apellido del tutor, o su DNI."
                      : "Revisá cómo está escrito el nombre de tu mascota."}
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center mt-2">
                    <button type="button" className="btn btn-outline btn-sm" onClick={limpiarBusqueda}>
                      <RotateCcw size={14} /> Limpiar búsqueda
                    </button>
                    <button type="button" className="btn btn-light btn-sm" onClick={() => navigate("/mascota-nueva")}>
                      + Agregar otra mascota
                    </button>
                  </div>
                </div>
              ) : busquedaHecha ? (
                <>
                  <h3 className="bk-subtitulo">
                    Resultados de la búsqueda ({totalResultados})
                  </h3>
                  {totalResultados > resultados.length && (
                    <p className="text-xs text-slate-500 mb-3">
                      Se muestran los primeros {resultados.length}. Escribí más datos para acotar la búsqueda.
                    </p>
                  )}
                  <ul className="bk-resultados">
                    {resultados.map((r) => {
                      const elegido = ficha?.id === r.id;
                      return (
                        <li key={r.id}>
                          <button
                            type="button"
                            className={`bk-resultado ${elegido ? "selected" : ""}`}
                            onClick={() => elegirPaciente(r.id)}
                            aria-pressed={elegido}
                          >
                            <img src={fotoMascota(r)} alt="" />
                            <div className="bk-resultado-mascota">
                              <strong>{r.nombre}</strong>
                              <small>{especieRazaEdad(r)}</small>
                            </div>
                            <div className="bk-resultado-tutor">
                              <span>
                                <User size={14} /> {r.tutor.nombre}
                              </span>
                              <span>
                                <FileText size={14} /> DNI: {r.tutor.dni_enmascarado || "sin cargar"}
                              </span>
                            </div>
                            <span className={`bk-radio ${elegido ? "on" : ""}`} aria-hidden>
                              {elegido && <Check size={14} />}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : (
                <div className="bk-ayuda">
                  <Info size={16} className="shrink-0 mt-0.5" />
                  <p>
                    {esPersonal
                      ? "Escribí al menos 2 letras del nombre de la mascota o del tutor, o 3 números del DNI. Los resultados aparecen acá."
                      : "Escribí el nombre de tu mascota o elegila de tus accesos rápidos."}
                  </p>
                </div>
              )}

              {!esPersonal && misMascotas.length > 0 && !busquedaHecha && (
                <div className="mt-4">
                  <span className="bk-filtro-label">Tus mascotas</span>
                  <div className="bk-chips">
                    {misMascotas.slice(0, 8).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={`bk-chip bk-chip-mascota ${ficha?.id === m.id ? "activo" : ""}`}
                        onClick={() => elegirPaciente(m.id)}
                      >
                        <img src={fotoMascota(m)} alt="" />
                        {m.nombre}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {!esPersonal && misMascotas.length === 0 && (
                <button type="button" className="bk-link mt-3" onClick={() => navigate("/mascota-nueva")}>
                  + Agregar otra mascota
                </button>
              )}
            </div>
          </div>

          {/* Ficha resumida del paciente seleccionado */}
          {cargandoFicha && <Cargando texto="Cargando paciente..." className="mt-4" />}
          {ficha && !cargandoFicha && (
            <FichaResumida ficha={ficha} esPersonal={esPersonal} onCambiar={cambiarPaciente} onElegirOtra={elegirPaciente} />
          )}

          {/* Tipo de atención */}
          <div className="bk-card mt-5">
            <div className="flex items-start gap-3 mb-4">
              <span className="bk-icono-titulo"><Stethoscope size={20} /></span>
              <div>
                <h2 className="text-lg font-bold">Tipo de atención</h2>
                <p className="text-sm text-slate-500">
                  {ficha
                    ? `Seleccioná el servicio que necesitás para ${ficha.nombre}. Cada turno corresponde a un único servicio.`
                    : "Primero buscá y seleccioná al paciente."}
                </p>
              </div>
            </div>

            {!ficha ? (
              <div className="bk-ayuda">
                <PawPrint size={16} className="shrink-0 mt-0.5" />
                <p>Los servicios se habilitan cuando elegís al paciente.</p>
              </div>
            ) : errorServicios ? (
              <div className="alert alert-error">{errorServicios}</div>
            ) : services.length === 0 ? (
              <Cargando texto="Cargando servicios..." />
            ) : (
              <div className="space-y-6" role="radiogroup" aria-label="Servicio">
                {serviciosPorCategoria.map((grupo) => (
                  <div key={grupo.clave}>
                    <h3 className="bk-grupo">{grupo.titulo}</h3>
                    <div className="bk-servicios">
                      {grupo.items.map((s) => {
                        const elegido = serviceId === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            role="radio"
                            aria-checked={elegido}
                            className={`bk-servicio ${elegido ? "selected" : ""}`}
                            onClick={() => {
                              setServiceId(s.id);
                              setError("");
                            }}
                          >
                            <span className={`bk-servicio-icono ${s.categoria === "especializado" ? "esp" : ""}`}>
                              {iconoServicio(s.icono)}
                            </span>
                            <span className="flex-1 min-w-0 text-left">
                              <span className="flex items-start justify-between gap-2">
                                <strong>{s.nombre}</strong>
                                {s.mostrar_precio !== false && s.precio > 0 && (
                                  <span className="bk-precio">{formatPrecio(s.precio)}</span>
                                )}
                              </span>
                              <small className="block">{s.descripcion}</small>
                              <span className="bk-servicio-meta">
                                <span>
                                  <Clock size={13} /> {duracionServicio(s)}
                                </span>
                                {s.requiere_evaluacion && (
                                  <span className="bk-cond bk-cond-ambar">
                                    <AlertTriangle size={12} /> Requiere evaluación previa
                                  </span>
                                )}
                                {s.derivacion_habilitada && (
                                  <span className="bk-cond">
                                    <FileCheck size={12} /> Sujeto a derivación
                                  </span>
                                )}
                              </span>
                              {s.condiciones && <span className="bk-condiciones">{s.condiciones}</span>}
                            </span>
                            <span className={`bk-radio ${elegido ? "on" : ""}`} aria-hidden>
                              {elegido && <Check size={14} />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {esEspecializado && (
                  <div className="bk-extra pagina-entra">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      <AlertCircle size={14} className="text-brand-600" /> Datos para el especialista (opcional)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block">
                        <span className="text-xs font-medium text-slate-700 block mb-1">Síntomas observados o sospecha</span>
                        <input
                          type="text"
                          value={sintomasObservados}
                          onChange={(e) => setSintomasObservados(e.target.value)}
                          placeholder="Ej.: tos nocturna, soplo detectado en una consulta previa"
                          className="bk-input"
                          maxLength={500}
                        />
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700 bk-input self-end">
                        <input
                          type="checkbox"
                          checked={tieneEstudiosPrevios}
                          onChange={(e) => setTieneEstudiosPrevios(e.target.checked)}
                        />
                        <span>Tiene placas o estudios previos de otra clínica</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="bk-acciones">
            <span />
            <button type="button" className="btn btn-primary" onClick={continuarEtapa1} disabled={!ficha || !servicio}>
              Continuar: fecha y sede <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ============ ETAPA 2 ============ */}
      {step === 2 && ficha && servicio && (
        <div key="paso-2" className="pagina-entra bk-contenedor bk-ancho">
          <EncabezadoEtapa
            icono={<Calendar size={22} />}
            titulo="Elegí fecha, horario y sede"
            subtitulo="Seleccioná el día, el horario disponible y la sede de atención."
          />

          {errorEtapa2 && <div className="alert alert-error" role="alert">{errorEtapa2}</div>}
          {avisoEtapa2 && (
            <div className="bk-aviso" role="status">
              <Info size={16} /> {avisoEtapa2}
            </div>
          )}

          <div className="bk-etapa2">
            {/* Calendario */}
            <section className="bk-card bk-calendario" aria-label="Calendario de disponibilidad">
              <div className="cal-head">
                <h3>
                  {MESES[Number(mes.split("-")[1]) - 1]} {mes.split("-")[0]}
                </h3>
                <div className="cal-nav">
                  <button
                    type="button"
                    onClick={() => setMes(sumarMes(mes, -1))}
                    disabled={mes <= mesActual()}
                    aria-label="Mes anterior"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button type="button" onClick={() => setMes(sumarMes(mes, 1))} aria-label="Mes siguiente">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
              <Calendario
                mes={mes}
                disponibles={diasDisponibles}
                seleccionada={fecha}
                cargando={cargandoDias}
                onElegir={elegirFecha}
              />
              <div className="bk-leyenda">
                <span><i className="disp" /> Disponible</span>
                <span><i className="nodisp" /> Sin turnos</span>
                <span><i className="sel" /> Elegido</span>
              </div>
              {!cargandoDias && sedeId && diasDisponibles.size === 0 && (
                <div className="bk-ayuda mt-3">
                  <Info size={16} className="shrink-0 mt-0.5" />
                  <p>
                    No quedan días disponibles este mes en {sede?.nombre}.{" "}
                    <button type="button" className="bk-link" onClick={() => setMes(sumarMes(mes, 1))}>
                      Ver el mes siguiente
                    </button>
                  </p>
                </div>
              )}
            </section>

            {/* Horarios */}
            <section className="bk-card" aria-label="Horarios disponibles">
              <h3 className="text-base font-bold">Horarios disponibles</h3>
              <p className="text-sm text-slate-500 mb-3">
                {fecha ? formatFechaTitulo(fecha) : "Elegí un día en el calendario."}
              </p>
              {!fecha ? (
                <div className="bk-ayuda">
                  <Calendar size={16} className="shrink-0 mt-0.5" />
                  <p>Los días disponibles están resaltados en el calendario.</p>
                </div>
              ) : cargandoHorarios ? (
                <Cargando texto="Buscando horarios..." />
              ) : horarios.filter((h) => h.disponible).length === 0 ? (
                <div className="bk-estado bk-estado-compacto">
                  <Clock size={24} className="text-slate-300" />
                  <strong>Sin horarios libres</strong>
                  <p>
                    {sede?.nombre} no tiene horarios libres ese día para {servicio.nombre}. Elegí otro día
                    {sedes.filter((s) => s.ofrece_servicio).length > 1 ? " u otra sede" : ""}.
                  </p>
                </div>
              ) : (
                <div className="bk-horarios" role="radiogroup" aria-label="Horario">
                  {horarios.map((h) => (
                    <button
                      key={h.hora}
                      type="button"
                      role="radio"
                      aria-checked={hora === h.hora}
                      disabled={!h.disponible}
                      title={h.disponible ? undefined : "Horario ocupado"}
                      className={`time-slot ${hora === h.hora ? "selected" : ""} ${!h.disponible ? "disabled" : ""}`}
                      onClick={() => {
                        setHora(h.hora);
                        setAvisoEtapa2("");
                        setErrorEtapa2("");
                      }}
                    >
                      {h.hora} hs
                    </button>
                  ))}
                </div>
              )}
              {fecha && horarios.some((h) => !h.disponible) && (
                <p className="text-[11px] text-slate-400 mt-2">Los horarios tachados ya están ocupados.</p>
              )}
            </section>

            {/* Sede */}
            <section className="bk-card bk-sedes-panel" aria-label="Sede de atención">
              <h3 className="text-base font-bold">Sede de atención</h3>
              <p className="text-sm text-slate-500 mb-3">Elegí la sede donde querés el turno.</p>
              {cargandoSedes && sedes.length === 0 ? (
                <Cargando texto="Cargando sedes..." />
              ) : (
                <div className="space-y-3" role="radiogroup" aria-label="Sede">
                  {sedes.map((s) => {
                    const elegida = s.id === sedeId;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="radio"
                        aria-checked={elegida}
                        disabled={!s.ofrece_servicio}
                        onClick={() => elegirSede(s)}
                        className={`bk-sede ${elegida ? "selected" : ""} ${!s.ofrece_servicio ? "off" : ""}`}
                      >
                        <MapPin size={18} className="shrink-0 mt-0.5 text-brand-600" />
                        <span className="flex-1 min-w-0 text-left">
                          <strong>{s.nombre}</strong>
                          <small>
                            {s.direccion}, {s.localidad}
                          </small>
                          {s.referencia && <small className="bk-ref">{s.referencia}</small>}
                          <EstadoSede sede={s} fecha={fecha} />
                        </span>
                        <span className={`bk-radio ${elegida ? "on" : ""}`} aria-hidden>
                          {elegida && <Check size={14} />}
                        </span>
                      </button>
                    );
                  })}
                  {sede?.latitud && sede?.longitud && (
                    <a
                      className="bk-link inline-flex items-center gap-1 text-xs"
                      href={`https://www.openstreetmap.org/?mlat=${sede.latitud}&mlon=${sede.longitud}#map=17/${sede.latitud}/${sede.longitud}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MapPin size={12} /> Ver {sede.nombre.replace("VetAnimal — ", "")} en el mapa
                    </a>
                  )}
                </div>
              )}
            </section>
          </div>

          <ResumenTurno ficha={ficha} servicio={servicio} fecha={fecha} hora={hora} sede={sede} />

          <div className="bk-acciones">
            <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>
              <ArrowLeft size={16} /> Volver
            </button>
            <button type="button" className="btn btn-primary" onClick={continuarEtapa2} disabled={!fecha || !hora || !sedeId}>
              Continuar a revisión <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ============ ETAPA 3 ============ */}
      {step === 3 && ficha && servicio && sede && (
        <div key="paso-3" className="pagina-entra bk-contenedor">
          <EncabezadoEtapa
            icono={<CalendarCheck size={22} />}
            titulo="Revisá y confirmá el turno"
            subtitulo="Verificá los datos antes de confirmar. Podés modificar cualquier dato sin empezar de nuevo."
          />

          {error && (
            <div className="alert alert-error flex flex-col sm:flex-row sm:items-center justify-between gap-3" role="alert">
              <span>{error}</span>
              {horarioTomado && (
                <button type="button" className="btn btn-primary btn-sm" onClick={elegirOtroHorario}>
                  Elegir otro horario
                </button>
              )}
            </div>
          )}

          <div className="bk-card p-0 overflow-hidden">
            <table className="bk-revision">
              <tbody>
                <tr>
                  <th scope="row">Paciente</th>
                  <td>
                    <div className="flex items-center gap-3">
                      <img src={fotoMascota(ficha)} alt="" className="w-11 h-11 rounded-full object-cover" />
                      <div>
                        <strong>{ficha.nombre}</strong>
                        <span className="block text-sm text-slate-500">
                          {[ficha.especie, ficha.raza].filter(Boolean).join(" / ")} · Tutor: {ficha.tutor.nombre}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="bk-mod">
                    <button type="button" className="bk-link" onClick={() => setStep(1)}>
                      <Pencil size={13} /> Modificar
                    </button>
                  </td>
                </tr>
                <tr>
                  <th scope="row">Servicio</th>
                  <td>
                    <strong>{servicio.nombre}</strong>
                    <span className="block text-sm text-slate-500">Duración: {duracionServicio(servicio)}</span>
                    {esEspecializado && (sintomasObservados || tieneEstudiosPrevios) && (
                      <span className="block text-xs text-slate-600 mt-1">
                        {sintomasObservados && <>Síntomas: {sintomasObservados}. </>}
                        {tieneEstudiosPrevios && "Presentará estudios previos."}
                      </span>
                    )}
                  </td>
                  <td className="bk-mod">
                    <button type="button" className="bk-link" onClick={() => setStep(1)}>
                      <Pencil size={13} /> Modificar
                    </button>
                  </td>
                </tr>
                <tr>
                  <th scope="row">Fecha y horario</th>
                  <td>
                    <strong>{formatFechaTitulo(fecha)}</strong>
                    <span className="block text-sm text-slate-500">{hora} hs</span>
                  </td>
                  <td className="bk-mod">
                    <button type="button" className="bk-link" onClick={() => setStep(2)}>
                      <Pencil size={13} /> Modificar
                    </button>
                  </td>
                </tr>
                <tr>
                  <th scope="row">Sede</th>
                  <td>
                    <strong>{sede.nombre}</strong>
                    <span className="block text-sm text-slate-500">
                      {sede.direccion}, {sede.localidad}
                    </span>
                  </td>
                  <td className="bk-mod">
                    <button type="button" className="bk-link" onClick={() => setStep(2)}>
                      <Pencil size={13} /> Modificar
                    </button>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <label htmlFor="bk-notas">Notas</label>
                    <span className="block text-[11px] font-normal normal-case tracking-normal text-slate-400">Opcional</span>
                  </th>
                  <td colSpan={2}>
                    <textarea
                      id="bk-notas"
                      value={notas}
                      onChange={(e) => setNotas(e.target.value)}
                      className="wizard-notes mt-0"
                      maxLength={1000}
                      placeholder="Información relevante para el equipo (ej.: está medicado, es nervioso, viene en ayunas)"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bk-acciones">
            <button type="button" className="btn btn-outline" onClick={() => setStep(2)} disabled={submitting}>
              <ArrowLeft size={16} /> Volver
            </button>
            <button type="button" className="btn btn-primary" onClick={confirmar} disabled={submitting}>
              {submitting ? "Registrando turno..." : (
                <>
                  Confirmar reserva <Check size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------------- Componentes de la reserva ----------------

const Stepper: React.FC<{ step: number; onIr: (n: number) => void }> = ({ step, onIr }) => (
  <ol className="bk-stepper" aria-label="Etapas de la reserva">
    {ETAPAS.map((nombre, i) => {
      const n = i + 1;
      const estado = step > n ? "done" : step === n ? "active" : "";
      return (
        <React.Fragment key={nombre}>
          <li className={`bk-step ${estado}`} aria-current={step === n ? "step" : undefined}>
            <button type="button" onClick={() => onIr(n)} disabled={n >= step} className="bk-step-circle">
              {step > n ? <Check size={18} /> : n}
            </button>
            <span>{nombre}</span>
          </li>
          {n < ETAPAS.length && <li className={`bk-step-line ${step > n ? "done" : ""}`} aria-hidden />}
        </React.Fragment>
      );
    })}
  </ol>
);

const EncabezadoEtapa: React.FC<{ icono: React.ReactNode; titulo: string; subtitulo: string }> = ({
  icono,
  titulo,
  subtitulo,
}) => (
  <div className="flex items-center gap-4 mb-6">
    <span className="bk-icono-grande">{icono}</span>
    <div>
      <h1 className="text-2xl sm:text-[1.7rem]">{titulo}</h1>
      <p className="text-slate-500">{subtitulo}</p>
    </div>
  </div>
);

const FichaResumida: React.FC<{
  ficha: FichaPaciente;
  esPersonal: boolean;
  onCambiar: () => void;
  onElegirOtra: (id: number) => void;
}> = ({ ficha, esPersonal, onCambiar, onElegirOtra }) => (
  <div className="bk-ficha pagina-entra" aria-label="Paciente seleccionado">
    <div className="bk-ficha-fila">
      <img src={fotoMascota(ficha)} alt="" className="bk-ficha-foto" />
      <div className="bk-ficha-nombre">
        <strong>{ficha.nombre}</strong>
        <small>{[ficha.especie, ficha.raza].filter(Boolean).join(" · ")}</small>
      </div>
      <div className="bk-ficha-dato">
        <Calendar size={16} />
        <span>
          <small>Edad</small>
          <strong>{formatEdad(ficha.edad) || "—"}</strong>
        </span>
      </div>
      <div className="bk-ficha-dato">
        <User size={16} />
        <span>
          <small>Tutor</small>
          <strong>{ficha.tutor.nombre}</strong>
        </span>
      </div>
      <div className="bk-ficha-dato">
        <FileText size={16} />
        <span>
          <small>DNI del tutor</small>
          <strong>{ficha.tutor.dni ? formatDni(ficha.tutor.dni) : "Sin cargar"}</strong>
        </span>
      </div>
      <div className="bk-ficha-acciones">
        <span className="bk-pill-ok">
          <CheckCircle2 size={15} /> Paciente seleccionado
        </span>
        <button type="button" className="bk-link" onClick={onCambiar}>
          Cambiar
        </button>
      </div>
    </div>
    {ficha.otras_mascotas.length > 0 && (
      <div className="bk-ficha-otras">
        <span>{esPersonal ? `Otras mascotas de ${ficha.tutor.nombre}:` : "Tus otras mascotas:"}</span>
        {ficha.otras_mascotas.map((o) => (
          <button key={o.id} type="button" className="bk-chip bk-chip-mascota" onClick={() => onElegirOtra(o.id)}>
            <img src={fotoMascota(o)} alt="" />
            {o.nombre}
          </button>
        ))}
      </div>
    )}
  </div>
);

const Calendario: React.FC<{
  mes: string;
  disponibles: Set<string>;
  seleccionada: string;
  cargando: boolean;
  onElegir: (fecha: string) => void;
}> = ({ mes, disponibles, seleccionada, cargando, onElegir }) => {
  const [anio, numMes] = mes.split("-").map(Number);
  const primerDia = new Date(Date.UTC(anio, numMes - 1, 1)).getUTCDay();
  const totalDias = new Date(Date.UTC(anio, numMes, 0)).getUTCDate();
  const hoy = hoyLocal();

  return (
    <div className={`cal-grid bk-cal ${cargando ? "cargando" : ""}`}>
      {DIAS_SEMANA.map((d) => (
        <div key={d} className="dow">
          {d}
        </div>
      ))}
      {Array.from({ length: primerDia }).map((_, i) => (
        <div key={`v-${i}`} />
      ))}
      {Array.from({ length: totalDias }).map((_, i) => {
        const dia = i + 1;
        const f = `${mes}-${String(dia).padStart(2, "0")}`;
        const disponible = disponibles.has(f);
        const elegida = f === seleccionada;
        const pasada = f < hoy;
        const clases = [
          "cal-day",
          disponible ? "bk-disp" : "bk-nodisp",
          elegida ? "selected" : "",
          f === hoy ? "today" : "",
        ].join(" ");
        return (
          <button
            key={f}
            type="button"
            className={clases}
            disabled={cargando || pasada || (!disponible && !elegida)}
            onClick={() => onElegir(f)}
            aria-label={`${dia}${disponible ? ", disponible" : ", sin turnos"}`}
            aria-pressed={elegida}
          >
            {dia}
          </button>
        );
      })}
    </div>
  );
};

const EstadoSede: React.FC<{ sede: Sede; fecha: string }> = ({ sede, fecha }) => {
  if (!sede.ofrece_servicio) {
    return <span className="bk-sede-estado gris">No realiza este servicio</span>;
  }
  if (!fecha || sede.horarios_libres === undefined) {
    return <span className="bk-sede-estado verde">● Turnos disponibles</span>;
  }
  return sede.horarios_libres > 0 ? (
    <span className="bk-sede-estado verde">
      ● {sede.horarios_libres} {sede.horarios_libres === 1 ? "horario libre" : "horarios libres"} el {formatFecha(fecha).substring(0, 5)}
    </span>
  ) : (
    <span className="bk-sede-estado ambar">● Sin horarios el {formatFecha(fecha).substring(0, 5)}</span>
  );
};

const ResumenTurno: React.FC<{
  ficha: FichaPaciente;
  servicio: Service;
  fecha: string;
  hora: string;
  sede: Sede | null;
}> = ({ ficha, servicio, fecha, hora, sede }) => (
  <section className="bk-resumen" aria-label="Resumen del turno">
    <h3>Resumen del turno</h3>
    <div className="bk-resumen-fila">
      <div className="bk-resumen-paciente">
        <img src={fotoMascota(ficha)} alt="" />
        <span>
          <strong>{ficha.nombre}</strong>
          <small>{especieRazaEdad(ficha)}</small>
        </span>
      </div>
      <ResumenDato icono={<Stethoscope size={15} />} etiqueta="Servicio" valor={servicio.nombre} />
      <ResumenDato icono={<Calendar size={15} />} etiqueta="Fecha" valor={fecha ? formatFecha(fecha) : "—"} />
      <ResumenDato icono={<Clock size={15} />} etiqueta="Horario" valor={hora ? `${hora} hs` : "—"} />
      <ResumenDato icono={<MapPin size={15} />} etiqueta="Sede" valor={sede?.nombre || "—"} />
    </div>
  </section>
);

const ResumenDato: React.FC<{ icono: React.ReactNode; etiqueta: string; valor: string }> = ({ icono, etiqueta, valor }) => (
  <div className="bk-resumen-dato">
    <small>
      {icono} {etiqueta}
    </small>
    <strong>{valor}</strong>
  </div>
);

const ReservaExitosa: React.FC<{
  turno: Turno;
  esPersonal: boolean;
  duracion: string;
  navigate: (path: string) => void;
  onOtro: () => void;
}> = ({ turno, esPersonal, duracion, navigate, onOtro }) => (
  <div className="wizard-page bk-page">
    <div className="bk-exito pagina-entra" role="status">
      <div className="bk-exito-icono">
        <CheckCircle2 size={40} />
      </div>
      <h1>Turno reservado</h1>
      <p className="text-slate-500">
        La reserva quedó registrada con el número <strong>#{turno.id}</strong> y figura en la agenda de la clínica.
        {turno.email_enviado && " Enviamos la confirmación por email."}
      </p>

      <dl className="bk-exito-datos">
        <div>
          <dt>Paciente</dt>
          <dd>
            {turno.mascota_nombre}
            <small>{[turno.mascota_especie, turno.mascota_raza].filter(Boolean).join(" / ")} · Tutor: {turno.dueno}</small>
          </dd>
        </div>
        <div>
          <dt>Servicio</dt>
          <dd>
            {turno.servicio_nombre}
            {duracion && <small>{duracion}</small>}
          </dd>
        </div>
        <div>
          <dt>Fecha y horario</dt>
          <dd>
            {formatFechaTitulo(turno.fecha)}
            <small>{turno.hora} hs · {turno.veterinario_nombre}</small>
          </dd>
        </div>
        <div>
          <dt>Sede</dt>
          <dd>
            {turno.sede_nombre}
            <small>
              {turno.sede_direccion}, {turno.sede_localidad}
            </small>
          </dd>
        </div>
        <div>
          <dt>Estado</dt>
          <dd>
            <span className={`badge badge-${turno.estado}`}>{turno.estado.toUpperCase()}</span>
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3 justify-center mt-6">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate(esPersonal ? `/admin/turnos?turno=${turno.id}` : "/perfil")}
        >
          <CalendarCheck size={16} /> {esPersonal ? "Ver en la agenda" : "Ver mis turnos"}
        </button>
        <button type="button" className="btn btn-outline" onClick={onOtro}>
          Reservar otro turno
        </button>
        <button type="button" className="btn btn-light" onClick={() => navigate("/")}>
          Volver al inicio
        </button>
      </div>
    </div>
  </div>
);
