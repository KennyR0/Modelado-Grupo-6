// Cliente mínimo de la API: identidad simulada (X-User-Id), errores RFC 9457 y estados de interfaz.

const CLAVE_USUARIO = 'impulsolocal.usuario';

export const usuarioActual = () => localStorage.getItem(CLAVE_USUARIO);

export class ProblemaApi extends Error {
  constructor(problema) {
    super(problema.detail || problema.title || 'Error');
    this.problema = problema;
  }
}

export async function api(ruta, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' };
  const id = usuarioActual();
  if (id) headers['X-User-Id'] = id;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(ruta, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ProblemaApi({ title: 'Sin conexión', detail: 'No se pudo contactar al servidor. Revisa tu conexión e intenta de nuevo.', status: 0 });
  }
  const datos = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ProblemaApi(datos ?? { title: 'Error', detail: `El servidor respondió ${res.status}.`, status: res.status });
  return datos;
}

/** Crea un elemento con texto seguro (sin innerHTML con datos). */
export function el(tag, props = {}, ...hijos) {
  const nodo = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') nodo.className = v;
    else if (k.startsWith('on')) nodo.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== false) nodo.setAttribute(k, v === true ? '' : v);
  }
  for (const h of hijos.flat()) if (h !== null && h !== undefined) nodo.append(h);
  return nodo;
}

/** Región de estado: tipo 'ok' | 'error' | 'aviso' | '' (limpia). Usa role=status / role=alert ya presentes en el HTML. */
export function mostrarEstado(region, tipo, mensaje, detalles = []) {
  region.className = `estado ${tipo}`;
  region.replaceChildren();
  if (!mensaje) return;
  region.append(el('p', {}, mensaje));
  if (detalles.length) region.append(el('ul', {}, detalles.map((d) => el('li', {}, d))));
}

/** Marca con aria-invalid los campos señalados por errors[].pointer (RFC 9457) y limpia los demás. */
export function marcarInvalidos(form, error, mapa = {}) {
  for (const campo of form.querySelectorAll('[aria-invalid]')) campo.removeAttribute('aria-invalid');
  for (const e of error?.problema?.errors ?? []) {
    const nombre = e.pointer?.replace('#/', '').split('/')[0];
    for (const n of [].concat(mapa[nombre] ?? nombre)) form.elements[n]?.setAttribute('aria-invalid', 'true');
  }
}

export function mostrarProblema(region, error, recuperar) {
  const p = error.problema ?? {};
  const detalles = (p.errors ?? []).map((e) => e.detail);
  mostrarEstado(region, 'error', `${p.title ?? 'Error'}: ${p.detail ?? error.message}`, detalles);
  if (recuperar) {
    region.append(el('button', { type: 'button', class: 'secundario', onclick: recuperar }, 'Reintentar'));
  }
}

/** Carga con estado de "cargando" accesible (aria-busy) y recuperación ante error. */
export async function conCarga(contenedor, region, tarea) {
  contenedor.setAttribute('aria-busy', 'true');
  try {
    return await tarea();
  } catch (e) {
    mostrarProblema(region, e, () => conCarga(contenedor, region, tarea));
    return undefined;
  } finally {
    contenedor.setAttribute('aria-busy', 'false');
  }
}

/** Selector "Ver como" con los perfiles ficticios del rol indicado. */
export async function iniciarSelector(select, rol, alCambiar) {
  const usuarios = (await api('/api/demo-usuarios')).filter((u) => u.rol === rol);
  select.replaceChildren(...usuarios.map((u) => el('option', { value: u.id }, `${u.alias} (${u.id})`)));
  const guardado = usuarioActual();
  const elegido = usuarios.some((u) => u.id === guardado) ? guardado : usuarios[0]?.id;
  if (elegido) {
    select.value = elegido;
    localStorage.setItem(CLAVE_USUARIO, elegido);
  }
  select.addEventListener('change', () => {
    localStorage.setItem(CLAVE_USUARIO, select.value);
    alCambiar();
  });
  alCambiar();
}

export const textoHorario = (h) => (h ? `${h.dia} ${h.inicio}–${h.fin}` : 'sin horario');
