// ============================================================
// Componente 01: Login
// Archivo: src/components/auth/Login.jsx
// Descripción: Formulario de inicio de sesión.
// Envía las credenciales a la API y guarda el token JWT
// en el AuthContext. Redirige al Dashboard si es exitoso.
// ============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/api';
import { FaCarWash } from 'react-icons/fa';
import { FiUser, FiLock, FiLogIn } from 'react-icons/fi';

function Login() {
  // ── Estado del formulario ──────────────────────────────────
  const [usuario,   setUsuario]   = useState('');    // campo nombre
  const [contrasena,setContrasena]= useState('');    // campo contraseña
  const [error,     setError]     = useState('');    // mensaje de error
  const [loading,   setLoading]   = useState(false); // estado de carga

  // Hooks de navegación y contexto
  const navigate = useNavigate();
  const { login } = useAuth();

  /**
   * manejarEnvio: valida campos y llama a la API de login
   * @param {Event} e - evento de envío del formulario
   */
  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError('');

    // Validación frontend: campos obligatorios
    if (!usuario.trim() || !contrasena.trim()) {
      setError('Por favor ingresa tu nombre de usuario y contraseña.');
      return;
    }

    setLoading(true);
    try {
      // Llamada a POST /api/auth/login
      const respuesta = await authService.login({
        Nombre:    usuario,
        Contrasena: contrasena,
      });

      // Guardar token y datos del usuario en el contexto global
      const { token, usuario: datosUsuario } = respuesta.data.data;
      login(token, datosUsuario);

      // Redirigir al dashboard
      navigate('/dashboard');

    } catch (err) {
      // Mostrar mensaje de error del servidor o genérico
      const msg = err.response?.data?.mensaje || 'Error al iniciar sesión. Intente nuevamente.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card fade-in">
        {/* Logo y título */}
        <div className="login-logo">
          <FaCarWash style={{ fontSize: '2.5rem', color: 'var(--primario)', marginBottom: 10 }} />
          <h2>Multiservicios La Primavera</h2>
          <p>Sistema de Gestión – Lavadero de Autos</p>
        </div>

        {/* Mensaje de error */}
        {error && (
          <div
            className="alert alert-danger"
            style={{ borderRadius: 8, fontSize: '0.85rem', marginBottom: 16 }}
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Formulario de inicio de sesión */}
        <form onSubmit={manejarEnvio} noValidate>
          {/* Campo: nombre de usuario */}
          <div style={{ marginBottom: 16 }}>
            <label className="form-label-primavera" htmlFor="usuario">
              <FiUser style={{ marginRight: 5 }} />
              Usuario
            </label>
            <input
              id="usuario"
              type="text"
              className="form-control-primavera"
              placeholder="Ingresa tu nombre de usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          {/* Campo: contraseña (type=password por seguridad) */}
          <div style={{ marginBottom: 24 }}>
            <label className="form-label-primavera" htmlFor="contrasena">
              <FiLock style={{ marginRight: 5 }} />
              Contraseña
            </label>
            <input
              id="contrasena"
              type="password"
              className="form-control-primavera"
              placeholder="Ingresa tu contraseña"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {/* Botón de envío */}
          <button
            type="submit"
            className="btn-primavera"
            style={{ width: '100%', justifyContent: 'center', padding: '11px' }}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                Verificando...
              </>
            ) : (
              <>
                <FiLogIn /> Iniciar Sesión
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
