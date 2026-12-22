import { useEffect, useState, type SyntheticEvent } from 'react';

const STRAPI_URL = 'http://localhost:1337';

interface LandingData {
  titulo: string;
  subtitulo: string;
  textoBoton: string;
}

interface Servicio {
  documentId: string;
  nombre: string;
  descripcion: string;
}

export default function App() {
  const [landing, setLanding] = useState<LandingData | null>(null);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);

  // Estados para el formulario CRUD
  const [nombre, setNombre] = useState<string>('');
  const [descripcion, setDescripcion] = useState<string>('');
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [guardando, setGuardando] = useState<boolean>(false);

  // 1. READ: Cargar datos iniciales
  async function cargarDatos() {
    try {
      const [resLanding, resServicios] = await Promise.all([
        fetch(`${STRAPI_URL}/api/landing`),
        fetch(`${STRAPI_URL}/api/servicios`),
      ]);

      const dataLanding = await resLanding.json();
      const dataServicios = await resServicios.json();

      setLanding(dataLanding.data);
      setServicios(dataServicios.data || []);
    } catch (error) {
      console.error('Error conectando con Strapi:', error);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  // 2. CREATE & UPDATE: Manejar envío del formulario
  async function manejarSubmit(e: SyntheticEvent) {
    e.preventDefault();
    if (!nombre.trim() || !descripcion.trim()) return;

    setGuardando(true);
    try {
      const url = editandoId
        ? `${STRAPI_URL}/api/servicios/${editandoId}`
        : `${STRAPI_URL}/api/servicios`;

      const method = editandoId ? 'PUT' : 'POST';

      const respuesta = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: { nombre, descripcion },
        }),
      });

      if (!respuesta.ok) throw new Error('Error al guardar en Strapi');

      // Limpiar formulario y recargar lista
      cancelarEdicion();
      await cargarDatos();
    } catch (error) {
      console.error(error);
      alert('No se pudo guardar. Verifica los permisos en Strapi.');
    } finally {
      setGuardando(false);
    }
  }

  // Cargar datos en el form para editar
  function iniciarEdicion(servicio: Servicio) {
    setEditandoId(servicio.documentId);
    setNombre(servicio.nombre);
    setDescripcion(servicio.descripcion);
  }

  function cancelarEdicion() {
    setEditandoId(null);
    setNombre('');
    setDescripcion('');
  }

  // 3. DELETE: Eliminar servicio
  async function eliminarServicio(documentId: string) {
    if (!confirm('¿Seguro que deseas eliminar este servicio?')) return;

    try {
      const respuesta = await fetch(`${STRAPI_URL}/api/servicios/${documentId}`, {
        method: 'DELETE',
      });

      if (!respuesta.ok) throw new Error('Error al eliminar');

      // Filtrar localmente para respuesta inmediata
      setServicios((prev) => prev.filter((s) => s.documentId !== documentId));
    } catch (error) {
      console.error(error);
      alert('No se pudo eliminar el servicio.');
    }
  }

  if (cargando) return <p style={{ padding: '2rem' }}>Cargando contenido...</p>;

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
      {/* Sección Hero */}
      {landing && (
        <header style={{ textAlign: 'center', padding: '3rem 1rem', background: '#f4f4f9', borderRadius: '12px' }}>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>{landing.titulo}</h1>
          <p style={{ fontSize: '1.1rem', color: '#555', marginBottom: '1.5rem' }}>{landing.subtitulo}</p>
          <button style={{ padding: '0.7rem 1.4rem', background: '#4945ff', color: '#fff', border: 'none', borderRadius: '6px' }}>
            {landing.textoBoton}
          </button>
        </header>
      )}

      {/* Formulario CRUD para Servicios */}
      <section style={{ marginTop: '2.5rem', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px', background: '#fafafa' }}>
        <h3>{editandoId ? 'Editar Servicio' : 'Agregar Nuevo Servicio'}</h3>
        <form onSubmit={manejarSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <input
            type="text"
            placeholder="Nombre del servicio"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
            style={{ padding: '0.7rem', borderRadius: '6px', border: '1px solid #ccc' }}
          />
          <textarea
            placeholder="Descripción del servicio"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            rows={3}
            required
            style={{ padding: '0.7rem', borderRadius: '6px', border: '1px solid #ccc' }}
          />
          <div style={{ display: 'flex', gap: '0.8rem' }}>
            <button
              type="submit"
              disabled={guardando}
              style={{ padding: '0.7rem 1.4rem', background: '#4945ff', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
            >
              {guardando ? 'Guardando...' : editandoId ? 'Actualizar Servicio' : 'Crear Servicio'}
            </button>
            {editandoId && (
              <button
                type="button"
                onClick={cancelarEdicion}
                style={{ padding: '0.7rem 1.4rem', background: '#e0e0e0', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Lista de Servicios */}
      <section style={{ marginTop: '2.5rem' }}>
        <h2>Nuestros Servicios ({servicios.length})</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
          {servicios.map((servicio) => (
            <article key={servicio.documentId} style={{ border: '1px solid #ddd', padding: '1.5rem', borderRadius: '8px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ marginTop: 0 }}>{servicio.nombre}</h3>
                <p style={{ color: '#666' }}>{servicio.descripcion}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button
                  onClick={() => iniciarEdicion(servicio)}
                  style={{ padding: '0.4rem 0.8rem', background: '#f0f0ff', color: '#4945ff', border: '1px solid #4945ff', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Editar
                </button>
                <button
                  onClick={() => eliminarServicio(servicio.documentId)}
                  style={{ padding: '0.4rem 0.8rem', background: '#fff0f0', color: '#d32f2f', border: '1px solid #d32f2f', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
