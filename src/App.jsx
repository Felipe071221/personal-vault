import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CATEGORIES,
  buildItemFromForm,
  emptyForm,
  formFromItem,
  loadItems,
  saveItems,
} from './data/items'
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
  const [items, setItems] = useState(loadItems)
  const [view, setView] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(() => loadItems()[0]?.id || null)
  const [revealed, setRevealed] = useState(false)
  const [toast, setToast] = useState('')
  const [mode, setMode] = useState('view') // view | create | edit
  const [draft, setDraft] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const toastTimer = useRef(null)

  useEffect(() => {
    saveItems(items)
  }, [items])

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      const matchesView =
        view === 'all' ||
        (view === 'favorites' ? item.favorite : item.category === view)

      let matchesQuery = true
      if (q) {
        const haystack = [
          item.title,
          item.subtitle,
          item.category,
          ...(item.fields || [])
            .filter((f) => !f.secret)
            .map((f) => f.value),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        matchesQuery = haystack.includes(q)
      }

      return matchesView && matchesQuery
    })
  }, [items, view, query])

  const selected =
    visibleItems.find((item) => item.id === selectedId) ||
    visibleItems[0] ||
    null

  const viewTitle =
    view === 'all' ? 'Todos los elementos' : view === 'favorites' ? 'Favoritos' : view

  useEffect(() => {
    setRevealed(false)
    setConfirmDelete(false)
  }, [selected?.id])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  function showToast(message) {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2000)
  }

  async function handleCopy(value) {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      // En contexto sin permiso de portapapeles se mantiene el feedback visual.
    }
    showToast('Copiado')
  }

  function openCreate() {
    const defaultCategory = CATEGORIES.includes(view) ? view : 'Inicios de sesión'
    setDraft(emptyForm(defaultCategory))
    setMode('create')
    setConfirmDelete(false)
  }

  function openEdit() {
    if (!selected) return
    setDraft(formFromItem(selected))
    setMode('edit')
    setConfirmDelete(false)
  }

  function cancelForm() {
    setMode('view')
    setDraft(null)
  }

  function handleSave(form) {
    if (mode === 'create') {
      const item = buildItemFromForm(form)
      setItems((prev) => [item, ...prev])
      setSelectedId(item.id)
      setView(item.category)
      setMode('view')
      setDraft(null)
      showToast('Elemento guardado')
      return
    }
    if (mode === 'edit' && selected) {
      const updated = buildItemFromForm(form, selected)
      setItems((prev) => prev.map((it) => (it.id === selected.id ? updated : it)))
      setSelectedId(updated.id)
      setView(updated.category)
      setMode('view')
      setDraft(null)
      showToast('Elemento guardado')
    }
  }

  function handleDelete() {
    if (!selected) return
    const id = selected.id
    const index = visibleItems.findIndex((it) => it.id === id)
    const next = visibleItems[index + 1] || visibleItems[index - 1] || null
    setItems((prev) => prev.filter((it) => it.id !== id))
    setSelectedId(next?.id || null)
    setConfirmDelete(false)
    setMode('view')
    setDraft(null)
    showToast('Elemento eliminado')
  }

  function toggleFavorite(id) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, favorite: !it.favorite } : it)),
    )
  }

  return (
    <div className="app">
      <Sidebar
        items={items}
        view={view}
        onViewChange={(next) => {
          setView(next)
          setMode('view')
          setDraft(null)
          setConfirmDelete(false)
        }}
        query={query}
        onQueryChange={setQuery}
      />
      <ItemList
        title={viewTitle}
        items={visibleItems}
        selectedId={selected?.id}
        onSelect={(id) => {
          setSelectedId(id)
          setMode('view')
          setDraft(null)
          setConfirmDelete(false)
        }}
        onNew={openCreate}
      />
      <ItemDetail
        item={selected}
        mode={mode}
        draft={draft}
        revealed={revealed}
        confirmDelete={confirmDelete}
        onToggleReveal={() => setRevealed((v) => !v)}
        onCopy={handleCopy}
        onEdit={openEdit}
        onDeleteAsk={() => setConfirmDelete(true)}
        onDeleteCancel={() => setConfirmDelete(false)}
        onDeleteConfirm={handleDelete}
        onDraftChange={setDraft}
        onSave={handleSave}
        onCancel={cancelForm}
        onToggleFavorite={toggleFavorite}
      />
      {toast && (
        <div className="toast" role="status">
          {toast}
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

function ItemList({ title, items, selectedId, onSelect, onNew }) {
  return (
    <section className="item-list" aria-label="Elementos">
      <header className="list-header">
        <div>
          <h2>{title}</h2>
          <span className="list-count">{items.length} elementos</span>
        </div>
        <button className="btn btn-primary" type="button" onClick={onNew}>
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

function ItemDetail({
  item,
  mode,
  draft,
  revealed,
  confirmDelete,
  onToggleReveal,
  onCopy,
  onEdit,
  onDeleteAsk,
  onDeleteCancel,
  onDeleteConfirm,
  onDraftChange,
  onSave,
  onCancel,
  onToggleFavorite,
}) {
  const isForm = mode === 'create' || mode === 'edit'

  if (isForm && draft) {
    return (
      <ItemForm
        mode={mode}
        draft={draft}
        onChange={onDraftChange}
        onSave={onSave}
        onCancel={onCancel}
      />
    )
  }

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
        <div className="detail-actions">
          <button
            className={`btn btn-ghost btn-favorite ${item.favorite ? 'active' : ''}`}
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            aria-pressed={item.favorite}
            aria-label={item.favorite ? 'Quitar de favoritos' : 'Marcar como favorito'}
            title={item.favorite ? 'Quitar de favoritos' : 'Marcar como favorito'}
          >
            <Icon name="star" size={15} />
            <span>{item.favorite ? 'Favorito' : 'Marcar favorito'}</span>
          </button>
          <button className="btn btn-ghost" type="button" onClick={onEdit}>
            <Icon name="edit" size={15} />
            <span>Editar</span>
          </button>
          <button className="btn btn-danger" type="button" onClick={onDeleteAsk}>
            <Icon name="trash" size={15} />
            <span>Eliminar</span>
          </button>
        </div>
      </header>

      {confirmDelete && (
        <div className="confirm-box" role="alert">
          <div>
            <strong>¿Eliminar este elemento?</strong>
            <p>Esta acción no se puede deshacer.</p>
          </div>
          <div className="confirm-actions">
            <button className="btn btn-ghost" type="button" onClick={onDeleteCancel}>
              Cancelar
            </button>
            <button className="btn btn-danger-solid" type="button" onClick={onDeleteConfirm}>
              Eliminar
            </button>
          </div>
        </div>
      )}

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

function ItemForm({ mode, draft, onChange, onSave, onCancel }) {
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [genLength, setGenLength] = useState(16)
  const [genOptions, setGenOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  })
  const [genError, setGenError] = useState('')

  function setField(name, value) {
    setError('')
    onChange({ ...draft, [name]: value })
  }

  function setOption(name) {
    setGenError('')
    setGenOptions((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  function generatePassword() {
    const pools = {
      uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      lowercase: 'abcdefghijklmnopqrstuvwxyz',
      numbers: '0123456789',
      symbols: '!@#$%&*?-_=+',
    }
    const selected = Object.entries(genOptions).filter(([, on]) => on)
    if (selected.length === 0) {
      setGenError('Selecciona al menos una opción.')
      return
    }

    const length = Math.min(32, Math.max(8, Number(genLength) || 16))
    const allChars = selected.map(([key]) => pools[key]).join('')
    const result = []

    function randomIndex(max) {
      if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        const arr = new Uint32Array(1)
        crypto.getRandomValues(arr)
        return arr[0] % max
      }
      return Math.floor(Math.random() * max)
    }

    // Garantiza al menos un carácter por tipo seleccionado.
    selected.forEach(([key]) => {
      const pool = pools[key]
      result.push(pool[randomIndex(pool.length)])
    })
    for (let i = result.length; i < length; i += 1) {
      result.push(allChars[randomIndex(allChars.length)])
    }
    // Mezcla (Fisher-Yates).
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = randomIndex(i + 1)
      ;[result[i], result[j]] = [result[j], result[i]]
    }

    setGenError('')
    setError('')
    setShowPassword(true)
    onChange({ ...draft, password: result.join('') })
  }

  function submit(e) {
    e.preventDefault()
    if (!draft.title.trim()) {
      setError('El título es obligatorio.')
      return
    }
    onSave(draft)
  }

  return (
    <main className="detail">
      <header className="detail-header form-header">
        <div className="detail-title">
          <p className="form-kicker">{mode === 'create' ? 'Nuevo elemento' : 'Editar elemento'}</p>
          <h1>{mode === 'create' ? 'Crear elemento' : 'Editar elemento'}</h1>
          <p>Completa los datos ficticios del elemento.</p>
        </div>
      </header>

      <form className="detail-body form-body" onSubmit={submit}>
        <div className="form-card">
          <FormField label="Título" required>
            <input
              className="input"
              type="text"
              value={draft.title}
              onChange={(e) => setField('title', e.target.value)}
              placeholder="Nombre del elemento"
              autoFocus
            />
          </FormField>

          <FormField label="Usuario">
            <input
              className="input"
              type="text"
              value={draft.username}
              onChange={(e) => setField('username', e.target.value)}
              placeholder="usuario@demo.test"
            />
          </FormField>

          <FormField label="Contraseña">
            <div className="input-with-action">
              <input
                className="input"
                type={showPassword ? 'text' : 'password'}
                value={draft.password}
                onChange={(e) => setField('password', e.target.value)}
                placeholder="Contraseña ficticia"
              />
              <button
                className="btn-text input-action"
                type="button"
                onClick={() => setShowPassword((v) => !v)}
              >
                <Icon name={showPassword ? 'eyeOff' : 'eye'} size={14} />
                <span>{showPassword ? 'Ocultar' : 'Mostrar'}</span>
              </button>
            </div>

            <div className="password-generator">
              <div className="generator-top">
                <button className="btn btn-ghost" type="button" onClick={generatePassword}>
                  Generar contraseña
                </button>
                <span className="generator-hint">Demostración (no real)</span>
              </div>

              <div className="generator-length">
                <label className="generator-length-label" htmlFor="pw-length">
                  Longitud
                </label>
                <input
                  id="pw-length"
                  className="range"
                  type="range"
                  min="8"
                  max="32"
                  value={genLength}
                  onChange={(e) => setGenLength(Number(e.target.value))}
                />
                <span className="generator-length-value">{genLength}</span>
              </div>

              <div className="generator-options">
                <label className="check-option">
                  <input
                    type="checkbox"
                    checked={genOptions.uppercase}
                    onChange={() => setOption('uppercase')}
                  />
                  <span>Mayúsculas</span>
                </label>
                <label className="check-option">
                  <input
                    type="checkbox"
                    checked={genOptions.lowercase}
                    onChange={() => setOption('lowercase')}
                  />
                  <span>Minúsculas</span>
                </label>
                <label className="check-option">
                  <input
                    type="checkbox"
                    checked={genOptions.numbers}
                    onChange={() => setOption('numbers')}
                  />
                  <span>Números</span>
                </label>
                <label className="check-option">
                  <input
                    type="checkbox"
                    checked={genOptions.symbols}
                    onChange={() => setOption('symbols')}
                  />
                  <span>Símbolos</span>
                </label>
              </div>
              {genError && <p className="form-error generator-error">{genError}</p>}
            </div>
          </FormField>

          <FormField label="Sitio web">
            <input
              className="input"
              type="text"
              value={draft.website}
              onChange={(e) => setField('website', e.target.value)}
              placeholder="ejemplo.com"
            />
          </FormField>

          <FormField label="Categoría">
            <select
              className="input"
              value={draft.category}
              onChange={(e) => setField('category', e.target.value)}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </FormField>

          <div className="form-field">
            <span className="field-label">Favorito</span>
            <label className="check-option favorite-check">
              <input
                type="checkbox"
                checked={!!draft.favorite}
                onChange={(e) => setField('favorite', e.target.checked)}
              />
              <span>Marcar como favorito</span>
            </label>
          </div>

          <FormField label="Notas">
            <textarea
              className="input input-textarea"
              value={draft.notes}
              onChange={(e) => setField('notes', e.target.value)}
              placeholder="Notas ficticias (opcional)"
              rows={4}
            />
          </FormField>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button className="btn btn-ghost" type="button" onClick={onCancel}>
            Cancelar
          </button>
          <button className="btn btn-primary" type="submit">
            Guardar
          </button>
        </div>
      </form>
    </main>
  )
}

function FormField({ label, required, children }) {
  return (
    <label className="form-field">
      <span className="field-label">
        {label}
        {required ? ' *' : ''}
      </span>
      {children}
    </label>
  )
}
