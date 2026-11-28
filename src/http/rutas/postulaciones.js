import { Router } from 'express';
import { requireRole } from '../auth.js';
import { postulacionesService } from '../../services/postulacionesService.js';

export function rutasPostulaciones(repo) {
  const servicio = postulacionesService(repo);
  const r = Router();

  // IMP-05: el voluntario postula; queda PENDIENTE.
  r.post('/retos/:id/postulaciones', requireRole('voluntario'), (req, res) => {
    const confirmarAunqueChoque = req.body?.confirmarAunqueChoque === true;
    res.status(201).json(servicio.postular(req.user, req.params.id, { confirmarAunqueChoque }));
  });

  // IMP-06: el organizador dueño revisa y decide.
  r.get('/retos/:id/postulaciones', requireRole('organizador'), (req, res) => {
    res.json(servicio.delReto(req.user, req.params.id));
  });
  r.post('/postulaciones/:id/decision', requireRole('organizador'), (req, res) => {
    res.json(servicio.decidir(req.user, req.params.id, req.body?.decision));
  });

  r.get('/mis-postulaciones', requireRole('voluntario'), (req, res) => {
    res.json(servicio.deVoluntario(req.user));
  });
  return r;
}
