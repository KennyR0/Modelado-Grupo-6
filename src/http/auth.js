import { DomainError } from '../domain/errors.js';

/**
 * Identidad SIMULADA (no es autenticación real): el cliente envía el
 * encabezado X-User-Id con uno de los perfiles ficticios del seed.
 */
export const demoAuth = (repo) => (req, res, next) => {
  const id = req.get('X-User-Id');
  req.user = id ? repo.usuarios.get(id) : undefined;
  if (!req.user) {
    return next(new DomainError('NO_AUTENTICADO', 'Elige un usuario demo en "Ver como".'));
  }
  next();
};

export const requireRole = (rol) => (req, res, next) =>
  req.user?.rol === rol
    ? next()
    : next(new DomainError('NO_AUTORIZADO', `Esta acción requiere rol ${rol}.`));
