// ============================================================
// Componente 09: LavadorList
// Archivo: src/components/lavadores/LavadorList.jsx
// Descripción: Contenedor del módulo de lavadores.
// Gestiona el listado de colaboradores con CRUD completo.
// Muestra el porcentaje de comisión (40%) de cada uno.
// ============================================================
import { useState, useEffect } from 'react';
import { lavadorService } from '../../services/api';
import { Spinner, AlertMsg } from '../common/UIComponents';
import { MdDirectionsCar } from 'react-icons/md';
import { FiEdit, FiTrash2, FiPlus, FiSave, FiX } from 'react-icons/fi';

function LavadorList() {
  // ── Estado ─────────────────────────────────────────────────
  const [lavadores,       setLavadores]       = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [mostrarForm,     setMostrarForm]     = useState(false);
  const [lavadorEditando, setLavadorEditando] = useState(null);
  const [alerta,          setAlerta]          = useState({ visible: false, tipo: '', mensaje: '' });

  // Estado del formulario
  const [nombre,     setNombre]     = useState('');
  const [porcentaje, setPorcentaje] = useState('40');
  const [errores,    setErrores]    = useState({});
  const [guardando,  setGuardando]  = useState(false);

  // ── Cargar lavadores al montar ─────────────────────────────
  useEffect(() => { cargarLavadores(); }, []);

  // Prellenar formulario cuando se edita
  useEffect(() => {
    if (lavadorEditando) {
      setNombre(lavadorEditando.Nombre       || '');
      setPorcentaje(String(lavadorEditando.Porcentaje || 40));
    } else {
      setNombre(''); setPorcentaje('40');
    }
  }, [lavadorEditando]);

  const cargarLavadores = async () => {
    setLoading(true);
    try {
      const res = await lavadorService.listar();
      setLavadores(res.data.data || []);
    } catch {
      setAlerta({ visible: true, tipo: 'error', mensaje: 'Error al cargar lavadores.' });
    } finally {
      setLoading(false);
    }
  };

  /**
   * validar: verifica campos del formulario de lavador
   */
  const validar = () => {
    const err = {};
    if (!nombre.trim()) err.nombre = 'El nombre es obligatorio.';
    if (parseFloat(porcentaje) < 0 || parseFloat(porcentaje) > 100)
      err.porcentaje = 'El porcentaje debe estar entre 0 y 100.';
    setErrores(err);
    return Object.keys(err).length === 0;
  };

  /**
   * manejarEnvio: crea o actualiza un lavador
   */
  const manejarEnvio = async (e) => {
    e.preventDefault();
    if (!validar()) return;

    const datos = { Nombre: nombre, Porcentaje: parseFloat(porcentaje) };
    setGuardando(true);
    try {
      if (lavadorEditando) {
        await lavadorService.actualizar(lavadorEditando.UniqueID, datos);
        setAlerta({ visible: true, tipo: 'success', mensaje: 'Lavador actualizado exitosamente.' });
      } else {
        await lavadorService.crear(datos);
        setAlerta({ visible: true, tipo: 'success', mensaje: 'Lavador registrado exitosamente.' });
      }
      setMostrarForm(false);
      setLavadorEditando(null);
      cargarLavadores();
    } catch (err) {
      const msg = err.response?.data?.mensaje || 'Error al guardar el lavador.';
      setAlerta({ visible: true, tipo: 'error', mensaje: msg });
    } finally {
      setGuardando(false);
    }
  };

  /**
   * manejarEliminar: borrado lógico con confirmación
   */
  const manejarEliminar = async (id, nombre) => {
    if (!window.confirm(`¿Deseas eliminar al lavador "${nombre}"?`)) return;
    try {
      await lavadorService.eliminar(id);
      setAlerta({ visible: true, tipo: 'success', mensaje: 'Lavador eliminado correctamente.' });
      cargarLavadores();
    } catch {
      setAlerta({ visible: true, tipo: 'error', mensaje: 'Error al eliminar el lavador.' });
    }
  };

  return (
    <div className="fade-in">
      {/* Encabezado */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div className="page-title" style={{ marginBottom: 0 }}>
          <MdDirectionsCar /> Personal – Lavadores
        </div>
        <button className="btn-primavera" onClick={() => { setMostrarForm(!mostrarForm); setLavadorEditando(null); }}>
          <FiPlus /> Nuevo Lavador
        </button>
      </div>

      {/* Formulario inline */}
      {mostrarForm && (
        <div className="card-primavera">
          <h6 style={{ fontWeight: 700, marginBottom: 16, color: 'var(--primario-dark)' }}>
            {lavadorEditando ? '✏️ Editar Lavador' : '➕ Nuevo Lavador'}
          </h6>
          <form onSubmit={manejarEnvio} noValidate>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label-primavera">Nombre *</label>
                <input
                  type="text"
                  className={`form-control-primavera ${errores.nombre ? 'error' : ''}`}
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  placeholder="Ej: Carlos Gómez"
                />
                {errores.nombre && <p className="form-error">{errores.nombre}</p>}
              </div>
              <div className="col-md-6">
                <label className="form-label-primavera">Porcentaje de comisión (%)</label>
                <input
                  type="number"
                  className={`form-control-primavera ${errores.porcentaje ? 'error' : ''}`}
                  value={porcentaje}
                  onChange={e => setPorcentaje(e.target.value)}
                  min="0" max="100" step="0.5"
                />
                {errores.porcentaje && <p className="form-error">{errores.porcentaje}</p>}
                <p style={{ fontSize: '0.75rem', color: 'var(--texto-suave)', marginTop: 3 }}>
                  Valor por defecto: 40%
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="submit" className="btn-primavera" disabled={guardando}>
                {guardando ? <><span className="spinner-border spinner-border-sm" /> Guardando...</> : <><FiSave /> Guardar</>}
              </button>
              <button type="button" className="btn-peligro" onClick={() => { setMostrarForm(false); setLavadorEditando(null); }}>
                <FiX /> Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <AlertMsg tipo={alerta.tipo} mensaje={alerta.mensaje} visible={alerta.visible} />

      {/* Lista de lavadores */}
      {loading ? <Spinner mensaje="Cargando lavadores..." /> : (
        <div className="card-primavera">
          <p style={{ fontSize: '0.82rem', color: 'var(--texto-suave)', marginBottom: 12 }}>
            Total lavadores: <strong>{lavadores.length}</strong>
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table className="tabla-primavera">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nombre</th>
                  <th>Comisión (%)</th>
                  <th>Registrado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {lavadores.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--texto-suave)' }}>
                      No hay lavadores registrados.
                    </td>
                  </tr>
                ) : lavadores.map((l, i) => (
                  <tr key={l.UniqueID}>
                    <td>{i + 1}</td>
                    <td><strong>{l.Nombre}</strong></td>
                    <td>
                      <span style={{
                        background: 'var(--acento-light)', color: 'var(--primario-dark)',
                        padding: '3px 10px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 700
                      }}>
                        {l.Porcentaje}%
                      </span>
                    </td>
                    <td>{l.CreadoEn ? new Date(l.CreadoEn).toLocaleDateString('es-CO') : '—'}</td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn-primavera"
                        style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                        onClick={() => { setLavadorEditando(l); setMostrarForm(true); }}
                        title="Editar"
                      >
                        <FiEdit />
                      </button>
                      <button
                        className="btn-peligro"
                        style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                        onClick={() => manejarEliminar(l.UniqueID, l.Nombre)}
                        title="Eliminar"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default LavadorList;
