import { Router } from 'express';
import { requireRole } from '../auth.js';
import { voluntarioService } from '../../services/voluntarioService.js';

export function rutasVoluntario(repo) {
  const servicio = voluntarioService(repo);
  const r = Router();

  // IMP-01: perfil propio con identidad ficticia.
  r.get('/perfil', requireRole('voluntario'), (req, res) => res.json(servicio.perfil(req.user)));
  r.put('/perfil', requireRole('voluntario'), (req, res) => {
    const perfil = servicio.actualizarPerfil(req.user, req.body ?? {});
    req.user = repo.usuarios.get(req.user.id);
    res.json(perfil);
  });

  // IMP-02: catálogo filtrable (cualquier usuario demo).
  r.get('/retos', (req, res) => {
    const { habilidad, dia } = req.query;
    res.json(servicio.catalogo({ habilidad, dia }));
  });
  r.get('/retos/:id', (req, res) => res.json(servicio.reto(req.params.id)));

  // IMP-04: recomendaciones explicadas (no crean postulaciones).
  r.get('/recomendaciones', requireRole('voluntario'), (req, res) => res.json(servicio.recomendaciones(req.user)));

  // IMP-07: consultar choques antes de postular.
  r.get('/retos/:id/conflictos', requireRole('voluntario'), (req, res) =>
    res.json(servicio.conflictos(req.user, req.params.id)),
  );
  return r;
}
