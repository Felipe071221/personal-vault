import { useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES, loadItems } from './data/items'
import { Icon } from './components/Icons'
import './styles.css'

const CATEGORY_ICONS = {
  'Inicios de sesión': 'login',
  'Notas seguras': 'note',
  Tarjetas: 'card',
  Identidades: 'identity',
  Contraseñas: 'key',
}

export default function App() {
  const [items] = useState(loadItems)
  const [view, setView] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(items[0]?.id)
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef(null)

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      const matchesView =
        view === 'all' ||
        (view === 'favorites' ? item.favorite : item.category === view)
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
      return matchesView && matchesQuery
    })
  }, [items, view, query])

  const selected = visibleItems.find((item) => item.id === selectedId) || visibleItems[0] || null
  const viewTitle =
    view === 'all' ? 'Todos los elementos' : view === 'favorites' ? 'Favoritos' : view

  useEffect(() => setRevealed(false), [selected?.id])
  useEffect(() => () => clearTimeout(copyTimer.current), [])

  async function handleCopy(value) {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      // En contexto sin permiso de portapapeles se mantiene el feedback visual.
    }
    setCopied(true)
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="app">
      <Sidebar
        items={items}
        view={view}
        onViewChange={setView}
        query={query}
        onQueryChange={setQuery}
      />
      <ItemList
        title={viewTitle}
        items={visibleItems}
        selectedId={selected?.id}
        onSelect={setSelectedId}
      />
      <ItemDetail
        item={selected}
        revealed={revealed}
        onToggleReveal={() => setRevealed((v) => !v)}
        onCopy={handleCopy}
      />
      {copied && (
        <div className="toast" role="status">
          Copiado
        </div>
      )}
    </div>
  )
}

function Sidebar({ items, view, onViewChange, query, onQueryChange }) {
  const favoriteCount = items.filter((i) => i.favorite).length
  return (
    <aside className="sidebar">
      <button className="vault-switcher" type="button">
        <span className="vault-switcher-icon">
          <Icon name="vault" size={18} />
        </span>
        <span className="vault-switcher-text">
          <strong>Personal</strong>
          <small>Personal Vault</small>
        </span>
        <Icon name="chevron" size={14} />
      </button>

      <label className="search">
        <Icon name="search" size={15} />
        <input
          type="search"
          placeholder="Buscar"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
      </label>

      <nav className="nav" aria-label="Navegación de bóveda">
        <NavButton
          icon="all"
          label="Todos los elementos"
          count={items.length}
          active={view === 'all'}
          onClick={() => onViewChange('all')}
        />
        <NavButton
          icon="star"
          label="Favoritos"
          count={favoriteCount}
          active={view === 'favorites'}
          onClick={() => onViewChange('favorites')}
        />

        <div className="nav-heading">Categorías</div>
        {CATEGORIES.map((category) => (
          <NavButton
            key={category}
            icon={CATEGORY_ICONS[category]}
            label={category}
            count={items.filter((i) => i.category === category).length}
            active={view === category}
            onClick={() => onViewChange(category)}
          />
        ))}
      </nav>
    </aside>
  )
}

function NavButton({ icon, label, count, active, onClick }) {
  return (
    <button
      className={`nav-item ${active ? 'active' : ''}`}
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
    >
      <Icon name={icon} size={16} />
      <span>{label}</span>
      <span className="count">{count}</span>
    </button>
  )
}

function ItemList({ title, items, selectedId, onSelect }) {
  return (
    <section className="item-list" aria-label="Elementos">
      <header className="list-header">
        <div>
          <h2>{title}</h2>
          <span className="list-count">{items.length} elementos</span>
        </div>
        <button className="btn btn-primary" type="button">
          <Icon name="plus" size={15} />
          <span>Nuevo elemento</span>
        </button>
      </header>

      <div className="list-body">
        {items.length === 0 ? (
          <p className="empty-list">No hay elementos para mostrar</p>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`item-row ${item.id === selectedId ? 'selected' : ''}`}
              onClick={() => onSelect(item.id)}
            >
              <span className="item-icon" style={{ backgroundColor: item.color }}>
                {item.icon}
              </span>
              <span className="item-text">
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </span>
              {item.favorite && <span className="fav-mark" title="Favorito">★</span>}
            </button>
          ))
        )}
      </div>
    </section>
  )
}

function ItemDetail({ item, revealed, onToggleReveal, onCopy }) {
  if (!item) {
    return (
      <main className="detail detail-empty">
        <p>Selecciona un elemento para ver sus detalles</p>
      </main>
    )
  }

  return (
    <main className="detail">
      <header className="detail-header">
        <span className="item-icon item-icon-large" style={{ backgroundColor: item.color }}>
          {item.icon}
        </span>
        <div className="detail-title">
          <h1>{item.title}</h1>
          <p>{item.subtitle}</p>
        </div>
        <button className="btn btn-ghost" type="button">
          <Icon name="edit" size={15} />
          <span>Editar</span>
        </button>
      </header>

      <div className="detail-body">
        <h3 className="section-title">Campos</h3>
        <div className="fields">
          {item.fields.map((field) => (
            <div className="field" key={field.label}>
              <div className="field-label">{field.label}</div>
              <div className="field-row">
                <div className={`field-value ${field.multiline ? 'multiline' : ''}`}>
                  {field.secret && !revealed ? '••••••••••••••' : field.value}
                </div>
                <div className="field-actions">
                  {field.secret && (
                    <button className="btn-text" type="button" onClick={onToggleReveal}>
                      <Icon name={revealed ? 'eyeOff' : 'eye'} size={14} />
                      <span>{revealed ? 'Ocultar' : 'Mostrar'}</span>
                    </button>
                  )}
                  <button
                    className="btn-text"
                    type="button"
                    onClick={() => onCopy(field.value)}
                  >
                    <Icon name="copy" size={14} />
                    <span>Copiar</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
