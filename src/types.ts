export type UserRole = 'cliente' | 'veterinario';

export interface User {
  id: number;
  nombre: string;
  email: string;
  rol: UserRole;
  telefono?: string;
  especialidad?: string | null;
  matricula?: string | null;
  dni?: string | null;
  foto?: string;
}

// Cliente tal como lo lista el panel del personal
export interface Cliente {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  dni?: string | null;
}

// Franja en la que un profesional atiende turnos. dia_semana: 0 = domingo … 6 = sábado
export interface HorarioAtencion {
  dia_semana: number;
  hora_inicio: string;
  hora_fin: string;
  sede_id?: number | null;
  sede_nombre?: string | null;
}

// Profesional de la clínica tal como lo lista el panel del personal
export interface Veterinario {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  especialidad: string | null;
  matricula: string | null;
  foto: string | null;
  // false = dado de baja: no ingresa ni recibe turnos, pero su historial se conserva
  activo: boolean;
  horarios: HorarioAtencion[];
  // Solo en la respuesta del alta: si se lo invitó a elegir su contraseña y si salió el email
  invitado?: boolean;
  email_enviado?: boolean;
}

// Operativo de una veterinaria móvil (castración, vacunación) publicado en el mapa
export interface OperativoMovil {
  id: number;
  titulo: string;
  organizador: string;
  servicios: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  direccion: string;
  localidad: string;
  latitud: number;
  longitud: number;
  requisitos: string | null;
  // Solo en la respuesta del alta: a cuántos anotados se avisa y si el envío de emails está activo
  avisos?: number;
  email_activo?: boolean;
  // Solo en la respuesta de una edición: si cambió el día, el horario o el lugar y se volvió a avisar
  cambio_avisado?: boolean;
}

export interface Pet {
  id: number;
  usuario_id: number;
  nombre: string;
  especie: string;
  raza?: string;
  edad?: number;
  peso?: number;
  foto?: string;
  estado_salud: string;
  alergias?: string;
  condiciones_cronicas?: string;
  codigo_qr?: string | null;
  qr_publico?: boolean;
  qr_mensaje?: string | null;
  qr_mostrar_telefono?: boolean;
  creado_en?: string;
  dueno?: string;
  telefono?: string;
  dueno_dni?: string | null;
}

// Lo que ve quien escanea la chapa QR de una mascota (sin datos de contacto del dueño)
export interface MascotaPublica {
  nombre: string;
  especie: string;
  raza?: string;
  edad?: number;
  foto?: string;
  alergias?: string;
  condiciones_cronicas?: string;
  qr_mensaje?: string;
  dueno: string;
  // Solo viene si el dueño eligió mostrarlo en la chapa
  telefono?: string;
  activa: boolean;
  // Solo viene si quien mira es el dueño o personal de la clínica
  mascota_id?: number;
}

export interface Service {
  id: number;
  nombre: string;
  descripcion: string;
  duracion_min: number;
  precio: number;
  icono: string;
  categoria?: 'general' | 'especializado';
  especialidad?: 'Cardiología' | 'Radiología / Diagnóstico por Imágenes' | 'Ecografía Doppler' | 'Traumatología Compleja' | 'Cirugía Especializada' | 'Laboratorio de Alta Complejidad' | string;
  estudio_sugerido?: string;
  derivacion_habilitada?: boolean;
  // Condiciones del catálogo vigente que se muestran al reservar
  activo?: boolean;
  requiere_evaluacion?: boolean;
  duracion_variable?: boolean;
  mostrar_precio?: boolean;
  condiciones?: string | null;
  // Sedes donde se presta el servicio
  sedes?: number[];
}

// Sede (sucursal) de atención
export interface Sede {
  id: number;
  nombre: string;
  direccion: string;
  localidad: string;
  referencia?: string | null;
  telefono?: string;
  latitud?: number | null;
  longitud?: number | null;
  // Solo cuando se consulta para un servicio (y una fecha)
  ofrece_servicio?: boolean;
  horarios_libres?: number;
}

// Resultado del buscador de pacientes al reservar un turno
export interface PacienteResultado {
  id: number;
  nombre: string;
  especie: string;
  raza?: string;
  edad?: number;
  peso?: number;
  foto?: string;
  estado_salud?: string;
  tutor: {
    id: number;
    nombre: string;
    dni_enmascarado: string | null;
    mascotas: number;
  };
}

export interface BusquedaPacientes {
  total: number;
  limite: number;
  resultados: PacienteResultado[];
}

// Ficha resumida del paciente elegido (se mantiene visible durante la reserva)
export interface FichaPaciente extends Omit<PacienteResultado, "tutor"> {
  tutor: PacienteResultado["tutor"] & {
    dni: string | null;
    telefono?: string;
    email?: string;
  };
  otras_mascotas: Array<{ id: number; nombre: string; especie: string; raza?: string; foto?: string }>;
}

// Horario de un día: los ocupados se muestran deshabilitados
export interface HorarioDia {
  hora: string;
  disponible: boolean;
}

export type TurnoEstado = 'pendiente' | 'confirmado' | 'cancelado' | 'completado';

export interface Turno {
  id: number;
  mascota_id: number;
  servicio_id: number;
  veterinario_id?: number | null;
  fecha: string;
  hora: string;
  duracion_min?: number;
  estado: TurnoEstado;
  notas?: string;
  creado_en?: string;
  mascota_nombre?: string;
  dueno?: string;
  dueno_email?: string;
  servicio_nombre?: string;
  veterinario_nombre?: string;
  mascota_especie?: string;
  mascota_raza?: string;
  mascota_foto?: string;
  dueno_dni?: string | null;
  sede_id?: number | null;
  sede_nombre?: string | null;
  sede_direccion?: string | null;
  sede_localidad?: string | null;
  
  // Metadatos de turno especializado y derivación médica
  es_especializado?: boolean;
  categoria_servicio?: 'general' | 'especializado';
  especialidad?: string;
  estudio_solicitado?: string;
  sintomas_observados?: string;
  tiene_estudios_previos?: boolean;
  derivado?: boolean;
  derivacion_id?: number;
  derivacion_codigo?: string;
  // Solo en la respuesta de la reserva: indica si salió el email de confirmación
  email_enviado?: boolean;
}

export type ConsultaTipo = 'CONTROL' | 'EMERGENCIA' | 'VACUNA' | 'CIRUGIA' | 'DIAGNOSTICO';

// Episodio clínico (una fila de `consultas`) con sus datos de atención
export interface Consulta {
  id: number;
  mascota_id: number;
  veterinario_id?: number | null;
  fecha: string;
  hora?: string | null;
  tipo: ConsultaTipo;
  titulo: string;
  descripcion: string;
  creado_en?: string;
  actualizado_en?: string | null;
  vet_nombre?: string;
  vet_matricula?: string | null;
  motivo_consulta?: string | null;
  antecedentes?: string | null;
  sintomas?: string | null;
  tiempo_evolucion?: string | null;
  examen_fisico?: string | null;
  temperatura?: number | null;
  frecuencia_cardiaca?: number | null;
  frecuencia_respiratoria?: number | null;
  presion_arterial?: string | null;
  peso?: number | null;
  hallazgos?: string | null;
  diagnostico?: string | null;
  observaciones?: string | null;
  recomendaciones?: string | null;
  proximo_control?: string | null;
  pautas_seguimiento?: string | null;
  // Cantidad de elementos asociados (badges de la línea de tiempo)
  estudios_count?: number;
  ordenes_count?: number;
  recetas_count?: number;
  adjuntos_count?: number;
}

export type EstudioEstado = 'PENDIENTE' | 'EN_CURSO' | 'FINALIZADO';
export type IndicacionEstado = 'VIGENTE' | 'FINALIZADA' | 'SUSPENDIDA';

export interface OrdenMedicaItem {
  id: number;
  consulta_id: number;
  indicacion: string;
  frecuencia: string;
  duracion: string;
  estado: IndicacionEstado;
  fecha_inicio?: string | null;
}

export interface RecetaItem {
  id: number;
  consulta_id: number;
  medicamento: string;
  dosis: string;
  via: string;
  frecuencia: string;
  duracion: string;
  indicaciones?: string | null;
  estado: IndicacionEstado;
  fecha_inicio?: string | null;
}

export interface AdjuntoClinico {
  id: number;
  consulta_id: number;
  nombre: string;
  categoria: string;
  mime: string;
  tamano_bytes: number;
  url: string;
  creado_en?: string;
}

// Episodio completo para la pantalla de detalle
export interface EpisodioClinico extends Consulta {
  estudios: Estudio[];
  ordenes: OrdenMedicaItem[];
  recetas: RecetaItem[];
  adjuntos: AdjuntoClinico[];
  mascota?: Pet;
}

export type VacunaEstado = 'AL_DIA' | 'VENCIDA' | 'PENDIENTE';

export interface Vacuna {
  id: number;
  mascota_id: number;
  nombre: string;
  fecha_aplicacion?: string;
  fecha_refuerzo?: string;
  estado: VacunaEstado;
}

export interface Estudio {
  id: number;
  mascota_id: number;
  nombre: string;
  tipo?: string;
  fecha: string;
  resultado_url?: string;
  imagen_url?: string;
  zona_anatomica?: string;
  observaciones?: string;
  veterinario_id?: number;
  veterinario_nombre?: string;
  institucion?: string;
  consulta_id?: number | null;
  estado?: EstudioEstado;
  profesional_area?: string | null;
  archivo_nombre?: string | null;
}

export interface CentroVeterinarioRecomendado {
  id: string;
  nombre: string;
  direccion: string;
  localidad: string;
  telefono: string;
  whatsapp?: string;
  horarios: string;
  especialidades: string[];
  equipamiento: string[];
  medico_responsable: string;
  distancia_estimada: string;
  acepta_urgencias: boolean;
}

export interface OrdenDerivacion {
  id: number;
  codigo: string;
  mascota_id: number;
  mascota_nombre: string;
  especie: string;
  raza?: string;
  edad?: number;
  peso?: number;
  dueno_nombre: string;
  dueno_telefono?: string;
  dueno_email?: string;
  
  veterinario_emisor_id: number;
  veterinario_emisor_nombre: string;
  veterinario_matricula: string;
  clinica_origen: string;
  
  centro_destino: CentroVeterinarioRecomendado;
  
  especialidad_derivada: 'Cardiología' | 'Radiología / Diagnóstico por Imágenes' | 'Ecografía Doppler' | 'Traumatología Compleja' | 'Cirugía Especializada' | 'Laboratorio de Alta Complejidad';
  estudio_solicitado: string;
  motivo_derivacion: 'Falta de especialista cardiólogo en sede' | 'Saturación de turnos / derivación prioritaria' | 'Equipamiento de alta complejidad requerido' | 'Evaluación prequirúrgica urgente';
  
  sospecha_diagnostica: string;
  resumen_clinico: string;
  indicaciones_previas: string;
  
  fecha_emision: string;
  fecha_validez_hasta: string;
  // Cuándo presentarse en el centro receptor, si ya se coordinó
  fecha_presentacion?: string | null;
  hora_presentacion?: string | null;
  estado: 'activa' | 'presentada' | 'completada' | 'vencida';
  creado_en: string;
}

export type ProductCategory = 'Medicamentos' | 'Bienestar y Estética' | 'Nutrición y Alimento' | 'Pulgas y Garrapatas';

export interface Product {
  id: number;
  nombre: string;
  categoria: ProductCategory;
  etiqueta?: string;
  descripcion?: string;
  precio: number;
  imagen?: string;
  requiere_receta?: boolean;
  stock?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: number;
  pedido_id: number;
  producto_id: number | null;
  cantidad: number;
  precio_unitario: number;
  producto_nombre: string;
  producto_imagen?: string | null;
  requiere_receta: boolean;
}

export type OrderEstado = 'pendiente' | 'pagado' | 'enviado' | 'entregado' | 'cancelado';

// Pago online de un pedido. De la tarjeta solo se conocen la marca y los últimos 4 dígitos
export interface PagoPedido {
  referencia: string;
  marca: string;
  ultimos4: string;
  cuotas: number;
}

// Lo que el formulario de pago le manda al servidor
export type DatosPago = Omit<PagoPedido, "referencia"> & { titular: string };

export interface Order {
  id: number;
  order_code: string;
  usuario_id: number;
  cliente_nombre: string;
  cliente_email: string;
  total: number;
  estado: OrderEstado;
  entrega: 'retiro' | 'envio';
  direccion_envio?: string | null;
  telefono_contacto?: string | null;
  creado_en: string;
  // null si se paga al retirar o recibir
  pago: PagoPedido | null;
  items: OrderItem[];
  // Solo en la respuesta de la compra: indica si salió el email de confirmación
  email_enviado?: boolean;
}

export interface AdminStats {
  totalHoy: number;
  pendientes: number;
  totalPacientes: number;
  totalClientes: number;
  pedidosPendientes: number;
}
