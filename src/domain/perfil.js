// IMP-01: perfil mínimo del voluntario con identidad ficticia y sin datos de contacto.
import { DomainError } from './errors.js';
import { aMinutos } from './horario.js';

export const DIAS = Object.freeze(['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo']);
const CAMPOS_CONTACTO = ['email', 'correo', 'telefono', 'celular', 'whatsapp', 'direccion'];
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const PARECE_EMAIL = /\S+@\S+\.\S+/;
const PARECE_TELEFONO = /\d{7,}/;

const pareceContacto = (texto) =>
  PARECE_EMAIL.test(texto) || PARECE_TELEFONO.test(texto.replace(/[\s\-().+]/g, ''));

function listaDeTextos(valor, campo, errors) {
  if (!Array.isArray(valor)) {
    errors.push({ pointer: `#/${campo}`, detail: 'Debe ser una lista de textos.' });
    return [];
  }
  return valor.map((v, i) => {
    const texto = String(v).trim().toLowerCase();
    if (pareceContacto(texto)) {
      errors.push({ pointer: `#/${campo}/${i}`, detail: 'No publiques datos de contacto (correo o teléfono).' });
    }
    return texto;
  });
}

export function validarPerfil(datos = {}) {
  const errors = [];

  for (const campo of CAMPOS_CONTACTO) {
    if (campo in datos) {
      errors.push({ pointer: `#/${campo}`, detail: 'El perfil no admite datos de contacto.' });
    }
  }

  const habilidades = listaDeTextos(datos.habilidades ?? [], 'habilidades', errors).filter(Boolean);
  if (habilidades.length === 0) {
    errors.push({ pointer: '#/habilidades', detail: 'Indica al menos una habilidad.' });
  }
  const intereses = listaDeTextos(datos.intereses ?? [], 'intereses', errors).filter(Boolean);

  const disponibilidad = Array.isArray(datos.disponibilidad) ? datos.disponibilidad : [];
  disponibilidad.forEach((f, i) => {
    if (!DIAS.includes(f?.dia)) {
      errors.push({ pointer: `#/disponibilidad/${i}/dia`, detail: `Día no válido. Usa: ${DIAS.join(', ')}.` });
    }
    if (!HORA.test(f?.inicio ?? '') || !HORA.test(f?.fin ?? '') || aMinutos(f.inicio) >= aMinutos(f.fin)) {
      errors.push({ pointer: `#/disponibilidad/${i}`, detail: 'La hora de inicio debe ser anterior a la de fin (HH:MM).' });
    }
  });

  if (errors.length > 0) {
    throw new DomainError('VALIDACION', 'Revisa los datos del perfil.', { errors });
  }
  return {
    habilidades,
    intereses,
    disponibilidad: disponibilidad.map(({ dia, inicio, fin }) => ({ dia, inicio, fin })),
  };
}
