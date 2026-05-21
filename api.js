// ============================================================
// Componente 14: Spinner
// Archivo: src/components/common/Spinner.jsx
// Descripción: Indicador de carga reutilizable.
// Se muestra mientras se esperan respuestas de la API.
// ============================================================
export function Spinner({ mensaje = 'Cargando...' }) {
  return (
    <div className="spinner-overlay">
      {/* Spinner de Bootstrap 5 */}
      <div
        className="spinner-border"
        style={{ color: 'var(--primario)', width: '2.5rem', height: '2.5rem' }}
        role="status"
        aria-label="Cargando"
      />
      <p style={{ color: 'var(--texto-suave)', fontSize: '0.88rem', margin: 0 }}>
        {mensaje}
      </p>
    </div>
  );
}

// ============================================================
// Componente 13: AlertMsg
// Archivo: src/components/common/AlertMsg.jsx
// Descripción: Mensaje de retroalimentación reutilizable.
// Muestra éxito (verde), error (rojo) o advertencia (amarillo).
// ============================================================
export function AlertMsg({ tipo = 'success', mensaje, visible }) {
  // No renderizar si no es visible o no hay mensaje
  if (!visible || !mensaje) return null;

  // Mapa de tipos de alerta de Bootstrap
  const mapaClase = {
    success:  'alert-success',
    error:    'alert-danger',
    warning:  'alert-warning',
  };

  return (
    <div
      className={`alert ${mapaClase[tipo] || 'alert-info'} fade-in`}
      role="alert"
      style={{ borderRadius: '8px', fontSize: '0.88rem', marginBottom: '16px' }}
    >
      {mensaje}
    </div>
  );
}
