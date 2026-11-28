import { api, el, mostrarEstado, mostrarProblema, marcarInvalidos, conCarga, iniciarSelector, textoHorario } from './api.js';

const $ = (id) => document.getElementById(id);
const lista = (texto) => texto.split(',').map((s) => s.trim()).filter(Boolean);

const ETIQUETA = {
  BORRADOR: 'Borrador (no visible en el catálogo)',
  PUBLICADO: 'Publicado',
  CERRADO: 'Cerrado y validado',
  CANCELADO: 'Cancelado',
  PENDIENTE: 'Pendiente',
  CONFIRMADA: 'Confirmada',
  RECHAZADA: 'Rechazada',
  PENDIENTE_REVISION: 'Pendiente de revisión',
  APROBADA: 'Aprobada',
};

const accion = (texto, alHacer, props = {}) =>
  el('button', { type: 'button', ...props, onclick: (ev) => alHacer(ev.currentTarget) }, texto);

async function ejecutar(boton, region, tarea, mensajeOk) {
  boton.disabled = true;
  try {
    const r = await tarea();
    mostrarEstado(region, 'ok', typeof mensajeOk === 'function' ? mensajeOk(r) : mensajeOk);
    await cargarRetos();
    region.focus(); // la tarjeta se re-renderiza: llevar el foco al mensaje de confirmación
    return r;
  } catch (e) {
    mostrarProblema(region, e);
    boton.disabled = false;
    return undefined;
  }
}

async function seccionPostulaciones(reto) {
  const postulaciones = await api(`/api/retos/${reto.id}/postulaciones`).catch(() => []);
  if (postulaciones.length === 0) return el('p', { class: 'vacio' }, 'Sin postulaciones todavía.');
  return el(
    'table',
    {},
    el('caption', {}, `Postulaciones de ${reto.titulo}`),
    el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Voluntario'), el('th', { scope: 'col' }, 'Estado'), el('th', { scope: 'col' }, 'Decisión'))),
    el(
      'tbody',
      {},
      postulaciones.map((p) =>
        el(
          'tr',
          {},
          el('td', {}, p.voluntarioId),
          el('td', {}, ETIQUETA[p.estado] ?? p.estado),
          el(
            'td',
            {},
            p.estado === 'PENDIENTE' && reto.estado === 'PUBLICADO'
              ? [
                  accion('Aceptar', (b) =>
                    ejecutar(b, $('estado-general'), () => api(`/api/postulaciones/${p.id}/decision`, { method: 'POST', body: { decision: 'ACEPTAR' } }), `Aceptaste a ${p.voluntarioId} en "${reto.titulo}".`),
                  { 'aria-label': `Aceptar a ${p.voluntarioId} en ${reto.titulo}` }),
                  ' ',
                  accion('Rechazar', (b) =>
                    ejecutar(b, $('estado-general'), () => api(`/api/postulaciones/${p.id}/decision`, { method: 'POST', body: { decision: 'RECHAZAR' } }), `Rechazaste a ${p.voluntarioId} en "${reto.titulo}".`),
                  { class: 'secundario', 'aria-label': `Rechazar a ${p.voluntarioId} en ${reto.titulo}` }),
                ]
              : '—',
          ),
        ),
      ),
    ),
  );
}

async function seccionEvidencias(reto) {
  const evidencias = await api(`/api/retos/${reto.id}/evidencias`).catch(() => []);
  if (evidencias.length === 0) return null;
  return el(
    'div',
    {},
    el('h4', {}, 'Evidencias de cierre'),
    el(
      'ul',
      {},
      evidencias.map((e) =>
        el(
          'li',
          {},
          `${e.voluntarioId}: "${e.descripcion}" (${ETIQUETA[e.estado] ?? e.estado}) `,
          e.estado === 'PENDIENTE_REVISION'
            ? [
                accion('Aprobar y cerrar reto', (b) =>
                  ejecutar(b, $('estado-general'), () => api(`/api/evidencias/${e.id}/validar`, { method: 'POST', body: { aprobar: true } }), `Validaste el cierre de "${reto.titulo}".`),
                ),
                ' ',
                accion('Rechazar evidencia', (b) =>
                  ejecutar(b, $('estado-general'), () => api(`/api/evidencias/${e.id}/validar`, { method: 'POST', body: { aprobar: false } }), 'Evidencia rechazada; el reto sigue abierto.'),
                { class: 'secundario' }),
              ]
            : null,
        ),
      ),
    ),
  );
}

function confirmarCancelacion(reto, boton) {
  const dlg = $('dialogo-cancelar');
  $('dk-texto').textContent = `¿Seguro que quieres cancelar "${reto.titulo}"? Dejará de admitir postulaciones.`;
  $('dk-motivo').value = '';
  dlg.returnValue = '';
  dlg.showModal();
  dlg.addEventListener(
    'close',
    async () => {
      if (dlg.returnValue !== 'si') {
        boton.focus();
        return;
      }
      const region = $('estado-general');
      try {
        const r = await api(`/api/retos/${reto.id}/cancelar`, { method: 'POST', body: { motivo: $('dk-motivo').value } });
        const alts = r.alternativas.map((a) => `${a.titulo}: ${a.razones.join('; ')}`);
        mostrarEstado(
          region,
          'ok',
          `"${reto.titulo}" cancelado. Voluntarios afectados: ${r.afectados.length}. Alternativas sugeridas (nadie fue inscrito):`,
          alts.length ? alts : ['No hay alternativas parecidas por ahora.'],
        );
        await cargarRetos();
        region.focus();
      } catch (e) {
        mostrarProblema(region, e);
      }
    },
    { once: true },
  );
}

async function cargarPanel() {
  const cont = $('panel');
  const datos = await conCarga(cont, $('estado-panel'), () => api('/api/panel'));
  if (!datos) return;
  if (datos.porReto.length === 0) {
    cont.replaceChildren(el('p', { class: 'vacio' }, 'Sin datos todavía: publica un reto para ver la participación.'));
    return;
  }
  const t = datos.totales;
  const fila = (celdas, th = false) => el('tr', {}, celdas.map((c, i) => el(th || i === 0 ? 'th' : 'td', th ? { scope: 'col' } : i === 0 ? { scope: 'row' } : {}, String(c))));
  cont.replaceChildren(
    el(
      'table',
      {},
      el('caption', {}, `Totales: ${t.pendientes} pendientes, ${t.confirmadas} confirmadas, ${t.cerradas} cerradas`),
      el('thead', {}, fila(['Reto', 'Estado', 'Pendientes', 'Confirmadas', 'Cerradas'], true)),
      el(
        'tbody',
        {},
        datos.porReto.map((r) => fila([r.titulo, ETIQUETA[r.estado] ?? r.estado, r.pendientes, r.confirmadas, r.cerradas])),
        fila(['Total', '', t.pendientes, t.confirmadas, t.cerradas]),
      ),
    ),
  );
}

async function cargarRetos() {
  cargarPanel();
  const ul = $('mis-retos');
  const region = $('estado-retos');
  const retos = await conCarga(ul, region, () => api('/api/organizador/retos'));
  if (!retos) return;
  if (retos.length === 0) {
    ul.replaceChildren(el('li', { class: 'vacio' }, 'Aún no tienes retos. Publica el primero con el formulario de arriba.'));
    return;
  }
  const items = await Promise.all(
    retos.map(async (r) => {
      const acciones = [];
      if (r.estado === 'BORRADOR') {
        acciones.push(
          accion('Publicar', (b) => ejecutar(b, $('estado-general'), () => api(`/api/retos/${r.id}/publicar`, { method: 'POST' }), `"${r.titulo}" publicado: ya aparece en el catálogo.`), { 'aria-label': `Publicar ${r.titulo}` }),
          ' ',
        );
      }
      if (r.estado === 'BORRADOR' || r.estado === 'PUBLICADO') {
        acciones.push(accion('Cancelar reto', (b) => confirmarCancelacion(r, b), { class: 'peligro', 'aria-label': `Cancelar ${r.titulo}` }));
      }
      return el(
        'li',
        { class: 'tarjeta' },
        el('h3', {}, r.titulo),
        el('p', {}, el('span', { class: 'etiqueta' }, ETIQUETA[r.estado] ?? r.estado)),
        el('p', {}, `Horario: ${textoHorario(r.horario)} · Cupo: ${r.cupo}`),
        el('p', {}, `Habilidades: ${(r.habilidades ?? []).join(', ')}`),
        el('p', { class: 'nota' }, `Historial: ${(r.historial ?? []).map((h) => h.estado + (h.motivo ? ` (${h.motivo})` : '')).join(' → ')}`),
        r.estado === 'BORRADOR' ? null : await seccionPostulaciones(r),
        await seccionEvidencias(r),
        acciones,
      );
    }),
  );
  ul.replaceChildren(...items);
}

$('nuevo-reto').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = ev.currentTarget; // capturar antes de await: currentTarget se vuelve null después
  const f = form.elements;
  const region = $('estado-nuevo');
  try {
    const reto = await api('/api/retos', {
      method: 'POST',
      body: {
        titulo: f.titulo.value,
        habilidades: lista(f.habilidades.value),
        horario: { dia: f.dia.value, inicio: f.inicio.value, fin: f.fin.value },
        cupo: Number(f.cupo.value),
        criterioCierre: f.criterioCierre.value,
      },
    });
    mostrarEstado(region, 'ok', `Borrador "${reto.titulo}" guardado. Publícalo en "Mis retos" para que aparezca en el catálogo.`);
    form.reset();
    marcarInvalidos(form, null);
    await cargarRetos();
  } catch (e) {
    mostrarProblema(region, e);
    marcarInvalidos(form, e, { horario: ['dia', 'inicio', 'fin'] });
    const primero = e.problema?.errors?.[0]?.pointer?.replace('#/', '');
    const campo = { horario: 'inicio' }[primero] ?? primero;
    if (campo && f[campo]) f[campo].focus();
  }
});

iniciarSelector($('ver-como'), 'organizador', async () => {
  mostrarEstado($('estado-general'), '', '');
  await cargarRetos();
}).catch((e) => mostrarProblema($('estado-general'), e, () => location.reload()));
