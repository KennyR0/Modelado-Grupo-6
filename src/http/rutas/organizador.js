import { Router } from 'express';
import { requireRole } from '../auth.js';
import { retosService } from '../../services/retosService.js';

export function rutasOrganizador(repo) {
  const servicio = retosService(repo);
  const r = Router();
  const soloOrg = requireRole('organizador');

  // IMP-03: crear (borrador) y publicar.
  r.get('/organizador/retos', soloOrg, (req, res) => res.json(servicio.deOrganizador(req.user)));

  // IMP-10: panel de participación.
  r.get('/panel', soloOrg, (req, res) => res.json(servicio.panel(req.user)));
  r.post('/retos', soloOrg, (req, res) => res.status(201).json(servicio.crear(req.user, req.body ?? {})));
  r.post('/retos/:id/publicar', soloOrg, (req, res) => res.json(servicio.publicar(req.user, req.params.id)));

  // IMP-09: cancelar y ofrecer alternativas (sin postular a nadie).
  r.post('/retos/:id/cancelar', soloOrg, (req, res) =>
    res.json(servicio.cancelar(req.user, req.params.id, req.body?.motivo)),
  );
  r.get('/retos/:id/alternativas', (req, res) => res.json(servicio.alternativas(req.params.id)));

  // IMP-08: evidencia del voluntario confirmado y validación del cierre por el organizador.
  r.post('/retos/:id/evidencias', requireRole('voluntario'), (req, res) =>
    res.status(201).json(servicio.enviarEvidencia(req.user, req.params.id, req.body?.descripcion)),
  );
  r.get('/retos/:id/evidencias', soloOrg, (req, res) => res.json(servicio.evidenciasDe(req.user, req.params.id)));
  r.post('/evidencias/:id/validar', soloOrg, (req, res) =>
    res.json(servicio.validarCierre(req.user, req.params.id, req.body?.aprobar)),
  );
  return r;
}
