import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { animate, stagger } from 'animejs'
import './catalogo.css'

function Catalogo() {
  const navigate = useNavigate()
  const usuario = localStorage.getItem('usuario')
  const claveCarrito = `carrito_${usuario}`

  const [productos, setProductos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [seleccionado, setSeleccionado] = useState(null)
  const [cantidad, setCantidad] = useState(1)
  const [error, setError] = useState('')
  const [categorias, setCategorias] = useState([])
  const [categoriaActiva, setCategoriaActiva] = useState('Todos')
  const [aviso, setAviso] = useState('')
  const [carritoAbierto, setCarritoAbierto] = useState(false)
  const [precioMin, setPrecioMin] = useState('')
  const [precioMax, setPrecioMax] = useState('')
  const [carrito, setCarrito] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(claveCarrito)) || []
    } catch {
      return []
    }
  })

  // Guardar el carrito cada vez que cambia
  useEffect(() => {
    localStorage.setItem(claveCarrito, JSON.stringify(carrito))
  }, [carrito, claveCarrito])

  const mostrarAviso = (texto) => {
    setAviso(texto)
    setTimeout(() => setAviso(''), 2000)
  }

  const salir = () => {
    localStorage.removeItem('usuario')
    navigate('/login')
  }

  // ---------- Carrito ----------
  const abrirProducto = (p) => {
    setSeleccionado(p)
    setCantidad(1)
  }

  const agregar = (p, cant = 1) => {
    if (p.stock <= 0) return
    setCarrito(prev => {
      const existe = prev.find(i => i.id === p.id)
      const nueva = Math.min((existe ? existe.cantidad : 0) + cant, p.stock)
      if (existe) {
        return prev.map(i => (i.id === p.id ? { ...i, cantidad: nueva } : i))
      }
      return [...prev, {
        id: p.id,
        nombre: p.nombre,
        precio: Number(p.precio),
        stock: p.stock,
        cantidad: nueva
      }]
    })
    mostrarAviso(`✓ ${p.nombre} agregado al carrito`)
  }

  const cambiarCantidad = (id, delta) => {
    setCarrito(prev =>
      prev.map(i =>
        i.id === id
          ? { ...i, cantidad: Math.min(Math.max(i.cantidad + delta, 1), i.stock) }
          : i
      )
    )
  }

  const quitar = (id) => setCarrito(prev => prev.filter(i => i.id !== id))
  const vaciar = () => setCarrito([])

    const finalizar = async () => {
      try {
        const res = await fetch('http://localhost:5013/api/comprar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: carrito.map(i => ({
              id: i.id,
              nombre: i.nombre,
              cantidad: i.cantidad
            }))
          })
        })
        const data = await res.json()

        if (!res.ok) {
          mostrarAviso(data.error || 'No se pudo completar la compra')
          return
        }

        localStorage.removeItem(claveCarrito)  
        setCarritoAbierto(false)
        mostrarAviso('¡Gracias por tu compra!')
        setTimeout(() => window.location.reload(), 1200)
      }     catch {
        mostrarAviso('No se pudo conectar con la API del catálogo (puerto 5013)')
      }
  }

  const totalItems = carrito.reduce((suma, i) => suma + i.cantidad, 0)
  const total = carrito.reduce((suma, i) => suma + i.precio * i.cantidad, 0)

  // ---------- Datos ----------
  useEffect(() => {                                   //filtro por precios
    const params = new URLSearchParams()
    if (busqueda) params.append('nombre', busqueda)
    if (precioMin) params.append('min', precioMin)
    if (precioMax) params.append('max', precioMax)

    fetch(`http://localhost:5013/api/productos?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setProductos(data)
          setError('')
        } else {
          setError('La API devolvió un error: ' + (data.error || JSON.stringify(data)))
        }
      })
      .catch(() => setError('No se pudo conectar con la API del catálogo (puerto 5013)'))
  },  [busqueda, precioMin, precioMax])

  useEffect(() => {
    fetch('http://localhost:5013/api/categorias')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setCategorias(data)
      })
      .catch(() => {})
  }, [])

  // ---------- Animaciones ----------
  useEffect(() => {
    if (document.querySelector('.card')) {
      animate('.card', {
        opacity: [0, 1],
        translateY: [30, 0],
        delay: stagger(60),
        duration: 600,
        ease: 'outQuad'
      })
    }
  }, [productos, categoriaActiva])

  useEffect(() => {
    if (seleccionado && document.querySelector('.modal')) {
      animate('.modal', {
        opacity: [0, 1],
        scale: [0.9, 1],
        duration: 300,
        ease: 'outQuad'
      })
    }
  }, [seleccionado])

  const productosFiltrados = categoriaActiva === 'Todos'
    ? productos
    : productos.filter(p => p.categoria === categoriaActiva)

  return (
    <>
      <header className="barra">
        <h1>TecnoCatálogo Virtual</h1>
        <div className="barra-derecha">
          <input
            type="text"
            placeholder="Buscar producto..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />
          <button className="btn-carrito" onClick={() => setCarritoAbierto(true)}>
            🛒 Carrito <span className="contador">{totalItems}</span>
          </button>
          <span className="saludo">Hola, {usuario}</span>
          <button className="btn-salir" onClick={salir}>Cerrar sesión</button>
        </div>
      </header>

      <nav className="menu-categorias">
        {['Todos', ...categorias.map(c => c.nombre)].map(nombre => (
          <button
            key={nombre}
            className={categoriaActiva === nombre ? 'chip activo' : 'chip'}
            onClick={() => setCategoriaActiva(nombre)}
          >
            {nombre}
          </button>
  ))}
      </nav>

      <div className="filtro-precio">
        <span>Precio:</span>
        <input
          type="number"
          min="0"
          placeholder="Mínimo"
          value={precioMin}
          onChange={e => setPrecioMin(e.target.value)}
        />
        <input
          type="number"
          min="0"
          placeholder="Máximo"
          value={precioMax}
          onChange={e => setPrecioMax(e.target.value)}
        />
        {(precioMin || precioMax) && (
          <button
            className="btn-limpiar"
            onClick={() => { setPrecioMin(''); setPrecioMax('') }}
          >
            Limpiar
          </button>
  )}
</div>

      <main className="contenedor">
        {error && <p className="error">{error}</p>}

        {productosFiltrados.length === 0 && !error && (
          <p className="vacio">No hay productos en esta categoría.</p>
        )}

        <div className="catalogo">
          {productosFiltrados.map(p => (
            <div className="card" key={p.id} onClick={() => abrirProducto(p)}>
              <div className="card-img">
                {p.categoria && <span className="etiqueta">{p.categoria}</span>}
                <img src={`/img/${p.id}.jpg`} alt={p.nombre} />
              </div>
              <h3>{p.nombre}</h3>
              <p className="precio">${Number(p.precio).toLocaleString('es-CO')}</p>
              <p className={p.stock > 0 ? 'stock' : 'stock agotado-card'}>
                {p.stock > 0 ? `${p.stock} disponibles` : 'Agotado'}
              </p>
              <button
                className="btn-agregar"
                disabled={p.stock <= 0}
                onClick={e => {
                  e.stopPropagation()
                  agregar(p)
                }}
              >
                {p.stock > 0 ? 'Agregar al carrito' : 'Agotado'}
              </button>
            </div>
          ))}
        </div>
      </main>

      {seleccionado && (
        <div className="fondo-modal" onClick={() => setSeleccionado(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="cerrar" onClick={() => setSeleccionado(null)}>✕</button>

            <img src={`/img/${seleccionado.id}.jpg`} alt={seleccionado.nombre} />

            <div className="modal-info">
              <h2>{seleccionado.nombre}</h2>
              {seleccionado.categoria && (
                <p className="categoria">{seleccionado.categoria}</p>
              )}
              <p className="precio-grande">
                ${Number(seleccionado.precio).toLocaleString('es-CO')}
              </p>
              <p>{seleccionado.descripcion}</p>
              <p className={seleccionado.stock > 0 ? 'disponible' : 'agotado'}>
                {seleccionado.stock > 0
                  ? `Disponible (${seleccionado.stock} unidades)`
                  : 'Agotado'}
              </p>

              {seleccionado.stock > 0 && (
                <div className="fila-agregar">
                  <div className="cantidad">
                    <button onClick={() => setCantidad(c => Math.max(c - 1, 1))}>−</button>
                    <span>{cantidad}</span>
                    <button onClick={() => setCantidad(c => Math.min(c + 1, seleccionado.stock))}>+</button>
                  </div>
                  <button
                    className="btn-agregar-card"
                    onClick={() => {
                      agregar(seleccionado, cantidad)
                      setSeleccionado(null)
                    }}
                  >
                    Agregar al carrito
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Panel lateral del carrito */}
      {carritoAbierto && (
        <div className="fondo-carrito" onClick={() => setCarritoAbierto(false)} />
      )}
      <aside className={carritoAbierto ? 'panel-carrito abierto' : 'panel-carrito'}>
        <div className="panel-cabecera">
          <h2>Tu carrito</h2>
          <button className="cerrar-panel" onClick={() => setCarritoAbierto(false)}>✕</button>
        </div>

        {carrito.length === 0 ? (
          <p className="vacio">Tu carrito está vacío.</p>
        ) : (
          <>
            <div className="panel-items">
              {carrito.map(i => (
                <div className="item" key={i.id}>
                  <img src={`/img/${i.id}.jpg`} alt={i.nombre} />
                  <div className="item-info">
                    <p className="item-nombre">{i.nombre}</p>
                    <p className="item-precio">
                      ${(i.precio * i.cantidad).toLocaleString('es-CO')}
                    </p>
                    <div className="cantidad">
                      <button onClick={() => cambiarCantidad(i.id, -1)}>−</button>
                      <span>{i.cantidad}</span>
                      <button onClick={() => cambiarCantidad(i.id, 1)}>+</button>
                    </div>
                  </div>
                  <button className="quitar" onClick={() => quitar(i.id)}>🗑</button>
                </div>
              ))}
            </div>

            <div className="panel-pie">
              <p className="total">
                Total: <strong>${total.toLocaleString('es-CO')}</strong>
              </p>
              <button className="btn-finalizar" onClick={finalizar}>Finalizar compra</button>
              <button className="btn-vaciar" onClick={vaciar}>Vaciar carrito</button>
            </div>
          </>
        )}
      </aside>

      {aviso && <div className="toast">{aviso}</div>}
    </>
  )
}

export default Catalogo