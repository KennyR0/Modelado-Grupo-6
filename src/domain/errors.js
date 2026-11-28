/**
 * Error de dominio con un código estable. La capa HTTP lo traduce a
 * Problem Details (RFC 9457) en src/http/errorHandler.js.
 */
export class DomainError extends Error {
  constructor(code, detail, { errors } = {}) {
    super(detail);
    this.name = 'DomainError';
    this.code = code;
    this.detail = detail;
    this.errors = errors;
  }
}
