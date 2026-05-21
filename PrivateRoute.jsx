// ============================================================
// Componente 08: ClienteForm
// Archivo: src/components/clientes/ClienteForm.jsx
// Descripción: Formulario de creación y edición de clientes.
// Opera en modo POST (crear) o PUT (editar) según props.
// Valida campos antes de enviar a la API.
// ============================================================
import { useState, useEffect } from 'react';
import { clienteService } from '../../services/api';
import { AlertMsg } from '../common/UIComponents';
import { FiSave, FiX } from 'react-icons/fi';

/**
 * ClienteForm: formulario reutilizable para crear y editar clientes.
 * @param {Object|null} clienteEditar - datos del cliente a editar (null = modo creación)
 * @param {Function}    onGuardar     - callback para actualizar la lista tras guardar
 * @param {Function}    onCancelar    - callback para cerrar el formulario
 */
export function ClienteForm({ clienteEditar, onGuardar, onCancelar }) {
  // ── Estado del formulario ──────────────────────────────────
  const [nombre,   setNombre]   = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [errores,  setErrores]  = useState({});
  const [loading,  setLoading]  = useState(false);
  const [alerta,   setAlerta]   = useState({ visible: false, tipo: '', mensaje: '' });

  // Si recibe datos para edición, prellenar los campos
  useEffect(() => {
    if (clienteEditar) {
      setNombre(clienteEditar.Nombre   || '');
      setApellido(clienteEditar.Apellido || '');
      setTelefono(clienteEditar.Telefono || '');
    }
  }, [clienteEditar]);

  /**
   * validar: verifica los campos antes del envío
   * @returns {boolean} true si todos los campos son válidos
   */
  const validar = () => {
    const nuevosErrores = {};
    if (!nombre.trim())   nuevosErrores.nombre   = 'El nombre es obligatorio.';
    if (!apellido.trim()) nuevosErrores.apellido = 'El apellido es obligatorio.';
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  /**
   * manejarEnvio: guarda el cliente (POST o PUT según el modo)
   */
  const manejarEnvio = async (e) => {
    e.preventDefault();
    if (!validar()) return;

    const datos = { Nombre: nombre, Apellido: apellido, Telefono: telefono || null };
    setLoading(true);
    try {
      if (clienteEditar) {
        // Modo edición: PUT /api/clientes/:id
        await clienteService.actualizar(clienteEditar.UniqueID, datos);
        setAlerta({ visible: true, tipo: 'success', mensaje: 'Cliente actualizado exitosamente.' });
      } else {
        // Modo creación: POST /api/clientes
        await clienteService.crear(datos);
        setAlerta({ visible: true, tipo: 'success', mensaje: 'Cliente registrado exitosamente.' });
        setNombre(''); setApellido(''); setTelefono('');
      }
      onGuardar(); // actualizar lista en el componente padre
    } catch (err) {
      const msg = err.response?.data?.mensaje || 'Error al guardar el cliente.';
      setAlerta({ visible: true, tipo: 'error', mensaje: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-primavera">
      <h6 style={{ fontWeight: 700, marginBottom: 16, color: 'var(--primario-dark)' }}>
        {clienteEditar ? '✏️ Editar Cliente' : '➕ Nuevo Cliente'}
      </h6>

      <AlertMsg tipo={alerta.tipo} mensaje={alerta.mensaje} visible={alerta.visible} />

      <form onSubmit={manejarEnvio} noValidate>
        <div className="row g-3">
          {/* Campo: Nombre */}
          <div className="col-md-4">
            <label className="form-label-primavera">Nombre *</label>
            <input
              type="text"
              className={`form-control-primavera ${errores.nombre ? 'error' : ''}`}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: María"
            />
            {errores.nombre && <p className="form-error">{errores.nombre}</p>}
          </div>

          {/* Campo: Apellido */}
          <div className="col-md-4">
            <label className="form-label-primavera">Apellido *</label>
            <input
              type="text"
              className={`form-control-primavera ${errores.apellido ? 'error' : ''}`}
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              placeholder="Ej: González"
            />
            {errores.apellido && <p className="form-error">{errores.apellido}</p>}
          </div>

          {/* Campo: Teléfono (opcional) */}
          <div className="col-md-4">
            <label className="form-label-primavera">Teléfono (opcional)</label>
            <input
              type="tel"
              className="form-control-primavera"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej: 3001234567"
              maxLength={20}
            />
          </div>
        </div>

        {/* Botones de acción */}
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button type="submit" className="btn-primavera" disabled={loading}>
            {loading
              ? <><span className="spinner-border spinner-border-sm" /> Guardando...</>
              : <><FiSave /> Guardar</>
            }
          </button>
          <button type="button" className="btn-peligro" onClick={onCancelar}>
            <FiX /> Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

// ============================================================
// Componente 07: ClienteList
// Archivo: src/components/clientes/ClienteList.jsx
// Descripción: Contenedor del módulo de clientes.
// Gestiona la lista completa con opciones de CRUD.
// ============================================================
import { useState, useEffect } from 'react';
import { clienteService } from '../../services/api';
import { ClienteForm } from './ClienteForm';
import { Spinner, AlertMsg } from '../common/UIComponents';
import { MdPeople } from 'react-icons/md';
import { FiEdit, FiTrash2, FiPlus } from 'react-icons/fi';

function ClienteList() {
  // ── Estado ─────────────────────────────────────────────────
  const [clientes,        setClientes]        = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [error,           setError]           = useState('');
  const [mostrarForm,     setMostrarForm]     = useState(false);
  const [clienteEditando, setClienteEditando] = useState(null);
  const [alerta,          setAlerta]          = useState({ visible: false, tipo: '', mensaje: '' });

  // ── Cargar clientes al montar ──────────────────────────────
  useEffect(() => { cargarClientes(); }, []);

  /**
   * cargarClientes: GET /api/clientes
   */
  const cargarClientes = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await clienteService.listar();
      setClientes(res.data.data || []);
    } catch {
      setError('No se pudo cargar la lista de clientes.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * manejarEliminar: borrado lógico con confirmación
   */
  const manejarEliminar = async (id, nombre) => {
    if (!window.confirm(`¿Deseas eliminar al cliente "${nombre}"?`)) return;
    try {
      await clienteService.eliminar(id);
      setAlerta({ visible: true, tipo: 'success', mensaje: 'Cliente eliminado correctamente.' });
      cargarClientes();
    } catch {
      setAlerta({ visible: true, tipo: 'error', mensaje: 'Error al eliminar el cliente.' });
    }
  };

  /**
   * manejarEditar: abre el formulario prellenado con el cliente seleccionado
   */
  const manejarEditar = (cliente) => {
    setClienteEditando(cliente);
    setMostrarForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * alGuardar: se llama cuando el formulario guarda exitosamente
   */
  const alGuardar = () => {
    setMostrarForm(false);
    setClienteEditando(null);
    cargarClientes();
  };

  return (
    <div className="fade-in">
      {/* Encabezado de la página */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div className="page-title" style={{ marginBottom: 0 }}>
          <MdPeople /> Clientes
        </div>
        <button
          className="btn-primavera"
          onClick={() => { setMostrarForm(!mostrarForm); setClienteEditando(null); }}
        >
          <FiPlus /> Nuevo Cliente
        </button>
      </div>

      {/* Formulario (visible al crear o editar) */}
      {mostrarForm && (
        <ClienteForm
          clienteEditar={clienteEditando}
          onGuardar={alGuardar}
          onCancelar={() => { setMostrarForm(false); setClienteEditando(null); }}
        />
      )}

      <AlertMsg tipo={alerta.tipo} mensaje={alerta.mensaje} visible={alerta.visible} />

      {/* Contenido: spinner, error o tabla */}
      {loading ? (
        <Spinner mensaje="Cargando clientes..." />
      ) : error ? (
        <AlertMsg tipo="error" mensaje={error} visible />
      ) : (
        <div className="card-primavera">
          <p style={{ fontSize: '0.82rem', color: 'var(--texto-suave)', marginBottom: 12 }}>
            Total registrados: <strong>{clientes.length}</strong>
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table className="tabla-primavera">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nombre Completo</th>
                  <th>Teléfono</th>
                  <th>Registrado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clientes.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--texto-suave)' }}>
                      No hay clientes registrados.
                    </td>
                  </tr>
                ) : (
                  clientes.map((c, i) => (
                    <tr key={c.UniqueID}>
                      <td>{i + 1}</td>
                      <td><strong>{c.Nombre} {c.Apellido}</strong></td>
                      <td>{c.Telefono || '—'}</td>
                      <td>{c.CreadoEn ? new Date(c.CreadoEn).toLocaleDateString('es-CO') : '—'}</td>
                      <td style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="btn-primavera"
                          style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                          onClick={() => manejarEditar(c)}
                          title="Editar"
                        >
                          <FiEdit />
                        </button>
                        <button
                          className="btn-peligro"
                          style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                          onClick={() => manejarEliminar(c.UniqueID, `${c.Nombre} ${c.Apellido}`)}
                          title="Eliminar"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default ClienteList;
