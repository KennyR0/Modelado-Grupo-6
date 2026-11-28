import { api, el, mostrarEstado, mostrarProblema, marcarInvalidos, conCarga, iniciarSelector, textoHorario } from './api.js';

const $ = (id) => document.getElementById(id);
const lista = (texto) => texto.split(',').map((s) => s.trim()).filter(Boolean);

const ETIQUETA_ESTADO = {
  PENDIENTE: 'Pendiente de decisión del organizador',
  CONFIRMADA: 'Confirmada',
  RECHAZADA: 'Rechazada',
};

let titulos = new Map(); // retoId -> título, para mostrar mis postulaciones

function tarjetaReto(reto, extra = []) {
  return el(
    'li',
    { class: 'tarjeta' },
    el('h3', {}, reto.titulo),
    el('p', {}, `Horario: ${textoHorario(reto.horario)}`),
    el('p', {}, `Habilidades: ${(reto.habilidades ?? []).join(', ')}`),
    reto.cuposDisponibles !== undefined ? el('p', {}, `Cupos disponibles: ${reto.cuposDisponibles}`) : null,
    reto.criterioCierre ? el('p', { class: 'nota' }, `Criterio de cierre: ${reto.criterioCierre}`) : null,
    extra,
  );
}

function botonPostular(reto) {
  return el(
    'button',
    { type: 'button', 'aria-label': `Postular a ${reto.titulo}`, onclick: (ev) => postular(reto, ev.currentTarget) },
    'Postular',
  );
}

async function postular(reto, boton, confirmarAunqueChoque = false) {
  const region = $('estado-general');
  boton.disabled = true;
  try {
    const p = await api(`/api/retos/${reto.id}/postulaciones`, { method: 'POST', body: { confirmarAunqueChoque } });
    mostrarEstado(
      region,
      p.advertencias?.length ? 'aviso' : 'ok',
      `Postulación enviada a "${reto.titulo}". Queda pendiente de la decisión del organizador.`,
      p.advertencias ?? [],
    );
    await refrescar();
    region.focus(); // el botón se re-renderiza: llevar el foco al mensaje de confirmación
  } catch (e) {
    if (e.problema?.type === '/problems/schedule-conflict') {
      const dlg = $('dialogo-choque');
      $('dc-detalle').replaceChildren(el('ul', {}, (e.problema.errors ?? []).map((x) => el('li', {}, x.detail))));
      dlg.returnValue = '';
      dlg.showModal();
      dlg.addEventListener(
        'close',
        () => {
          if (dlg.returnValue === 'confirmar') postular(reto, boton, true);
          else {
            mostrarEstado(region, 'aviso', `No se envió la postulación a "${reto.titulo}". Revisa tus horarios.`);
            boton.disabled = false;
            boton.focus();
          }
        },
        { once: true },
      );
      return;
    }
    mostrarProblema(region, e);
    boton.disabled = false;
  }
}

async function cargarRecomendaciones() {
  const ul = $('recomendaciones');
  const recs = await conCarga(ul, $('estado-general'), () => api('/api/recomendaciones'));
  if (!recs) return;
  if (recs.length === 0) {
    ul.replaceChildren(el('li', { class: 'vacio' }, 'Aún no hay recomendaciones. Completa tu perfil con habilidades y disponibilidad.'));
    return;
  }
  ul.replaceChildren(
    ...recs.map((r) =>
      el(
        'li',
        { class: 'tarjeta' },
        el('h3', {}, r.titulo),
        el('p', {}, 'Por qué te lo sugerimos:'),
        el('ul', {}, r.razones.map((x) => el('li', {}, x))),
        botonPostular({ id: r.retoId, titulo: r.titulo }),
      ),
    ),
  );
}

async function cargarCatalogo() {
  const form = new FormData($('filtros'));
  const qs = new URLSearchParams();
  for (const k of ['habilidad', 'dia']) if (form.get(k)) qs.set(k, form.get(k).trim().toLowerCase());
  const ul = $('catalogo');
  const region = $('estado-catalogo');
  mostrarEstado(region, '', '');
  const retos = await conCarga(ul, region, () => api(`/api/retos?${qs}`));
  if (!retos) return;
  retos.forEach((r) => titulos.set(r.id, r.titulo));
  if (retos.length === 0) {
    ul.replaceChildren();
    mostrarEstado(region, 'aviso', 'No hay retos abiertos con esos filtros. Prueba con otra habilidad o día.');
    return;
  }
  mostrarEstado(region, 'ok', `${retos.length} reto(s) abiertos.`);
  ul.replaceChildren(...retos.map((r) => tarjetaReto(r, [botonPostular(r)])));
}

async function cargarMias() {
  const ul = $('mias');
  const region = $('estado-mias');
  const mias = await conCarga(ul, region, () => api('/api/mis-postulaciones'));
  if (!mias) return;
  if (mias.length === 0) {
    ul.replaceChildren(el('li', { class: 'vacio' }, 'Todavía no te has postulado a ningún reto.'));
    return;
  }
  const items = await Promise.all(
    mias.map(async (p) => {
      let reto = { titulo: titulos.get(p.retoId) ?? p.retoId };
      try {
        reto = await api(`/api/retos/${p.retoId}`);
      } catch {
        /* se muestra el id si el reto no se puede leer */
      }
      const extra = [el('p', {}, el('span', { class: 'etiqueta' }, ETIQUETA_ESTADO[p.estado] ?? p.estado))];
      if (reto.estado === 'CANCELADO') {
        extra.push(el('p', {}, 'Este reto fue cancelado.'), await alternativas(p.retoId));
      }
      if (p.estado === 'CONFIRMADA' && reto.estado === 'PUBLICADO') extra.push(formEvidencia(reto));
      if (reto.estado === 'CERRADO') extra.push(el('p', {}, 'Reto cerrado y validado por el organizador.'));
      return el(
        'li',
        { class: 'tarjeta' },
        el('h3', {}, reto.titulo),
        reto.horario ? el('p', {}, `Horario: ${textoHorario(reto.horario)}`) : null,
        extra,
      );
    }),
  );
  ul.replaceChildren(...items);
}

async function alternativas(retoId) {
  const alts = await api(`/api/retos/${retoId}/alternativas`).catch(() => []);
  if (alts.length === 0) return el('p', { class: 'vacio' }, 'No encontramos alternativas parecidas por ahora.');
  return el(
    'div',
    {},
    el('p', {}, 'Te sugerimos estos retos (postular es tu decisión):'),
    el('ul', {}, alts.map((a) => el('li', {}, `${a.titulo}: ${a.razones.join('; ')}`))),
  );
}

function formEvidencia(reto) {
  const id = `ev-${reto.id}`;
  const region = el('div', { class: 'estado', role: 'status' });
  const form = el(
    'form',
    {
      onsubmit: async (ev) => {
        ev.preventDefault();
        try {
          await api(`/api/retos/${reto.id}/evidencias`, { method: 'POST', body: { descripcion: form.elements.descripcion.value } });
          mostrarEstado(region, 'ok', 'Evidencia enviada. Queda pendiente de revisión del organizador.');
          form.reset();
        } catch (e) {
          mostrarProblema(region, e);
        }
      },
    },
    el('label', { for: id }, `Evidencia de cierre (${reto.criterioCierre ?? 'según el criterio del reto'})`),
    el('textarea', { id, name: 'descripcion', rows: '2', required: true }),
    el('button', { type: 'submit' }, 'Enviar evidencia'),
  );
  return el('div', {}, form, region);
}

async function cargarPerfil() {
  const perfil = await api('/api/perfil').catch((e) => {
    mostrarProblema($('estado-perfil'), e, cargarPerfil);
    return null;
  });
  if (!perfil) return;
  const f = $('perfil').elements;
  f.habilidades.value = perfil.habilidades.join(', ');
  f.intereses.value = perfil.intereses.join(', ');
  const franja = perfil.disponibilidad[0] ?? { dia: 'sabado', inicio: '09:00', fin: '13:00' };
  f.dia.value = franja.dia;
  f.inicio.value = franja.inicio;
  f.fin.value = franja.fin;
}

$('perfil').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = ev.currentTarget;
  const f = form.elements;
  const region = $('estado-perfil');
  try {
    await api('/api/perfil', {
      method: 'PUT',
      body: {
        habilidades: lista(f.habilidades.value),
        intereses: lista(f.intereses.value),
        disponibilidad: [{ dia: f.dia.value, inicio: f.inicio.value, fin: f.fin.value }],
      },
    });
    mostrarEstado(region, 'ok', 'Perfil guardado. Las recomendaciones se actualizaron.');
    marcarInvalidos(form, null);
    await cargarRecomendaciones();
  } catch (e) {
    mostrarProblema(region, e);
    marcarInvalidos(form, e, { disponibilidad: ['dia', 'inicio', 'fin'] });
    f.habilidades.focus();
  }
});

$('filtros').addEventListener('submit', (ev) => {
  ev.preventDefault();
  cargarCatalogo();
});

async function refrescar() {
  await cargarCatalogo();
  await Promise.all([cargarRecomendaciones(), cargarMias()]);
}

iniciarSelector($('ver-como'), 'voluntario', async () => {
  mostrarEstado($('estado-general'), '', '');
  await cargarPerfil();
  await refrescar();
}).catch((e) => mostrarProblema($('estado-general'), e, () => location.reload()));
