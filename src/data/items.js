// Todos los valores son ficticios: este prototipo nunca guarda contraseñas reales.
export const STORAGE_KEY = 'personal-vault-items'

export const CATEGORIES = [
  'Inicios de sesión',
  'Notas seguras',
  'Tarjetas',
  'Identidades',
  'Contraseñas',
]

export const SAMPLE_ITEMS = [
  {
    id: 'github',
    title: 'GitHub',
    subtitle: 'cuenta-ejemplo@demo.test',
    category: 'Inicios de sesión',
    favorite: true,
    icon: 'GH',
    color: '#4b5563',
    fields: [
      { label: 'Usuario', value: 'desarrollador-ejemplo' },
      { label: 'Contraseña', value: 'Ejemplo-Ficticio-1234', secret: true },
      { label: 'Sitio web', value: 'github.com' },
      { label: 'Nota', value: 'Cuenta de demostración sin datos reales.' },
    ],
  },
  {
    id: 'netflix',
    title: 'Netflix',
    subtitle: 'perfil personal de ejemplo',
    category: 'Inicios de sesión',
    favorite: false,
    icon: 'N',
    color: '#b91c1c',
    fields: [
      { label: 'Correo', value: 'suscripcion@demo.test' },
      { label: 'Contraseña', value: 'Otro-Ejemplo-9876', secret: true },
      { label: 'Sitio web', value: 'netflix.com' },
      { label: 'Perfil', value: 'Personal (ficticio)' },
    ],
  },
  {
    id: 'correo',
    title: 'Correo',
    subtitle: 'correo-ejemplo@demo.test',
    category: 'Inicios de sesión',
    favorite: true,
    icon: '@',
    color: '#2563eb',
    fields: [
      { label: 'Correo electrónico', value: 'correo-ejemplo@demo.test' },
      { label: 'Contraseña', value: 'Correo-Ficticio-2026', secret: true },
      { label: 'Servidor', value: 'imap.demo.test' },
    ],
  },
  {
    id: 'nota-segura',
    title: 'Nota segura de ejemplo',
    subtitle: 'Nota ficticia',
    category: 'Notas seguras',
    favorite: false,
    icon: 'N',
    color: '#a16207',
    fields: [
      {
        label: 'Contenido',
        value:
          'Esta es una nota de ejemplo con datos inventados para mostrar el diseño de Personal Vault. Nunca escribas aquí información real.',
        multiline: true,
      },
      { label: 'Categoría', value: 'Notas seguras' },
    ],
  },
]

function normalizeItem(item) {
  if (!item || typeof item !== 'object') return null
  const category = CATEGORIES.includes(item.category) ? item.category : 'Inicios de sesión'
  return { ...item, category, favorite: !!item.favorite }
}

export function loadItems() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeItem).filter(Boolean)
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_ITEMS))
  } catch {
    // Si localStorage no está disponible, se usa el dataset de ejemplo en memoria.
  }
  return SAMPLE_ITEMS
}

export function saveItems(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Sin persistencia disponible: se mantiene el estado en memoria.
  }
}

export function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `item-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const COLORS = ['#4b5563', '#2563eb', '#0f766e', '#7c3aed', '#b45309', '#b91c1c', '#475569']

function pickColor(seed) {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) hash = (hash + seed.charCodeAt(i)) % COLORS.length
  return COLORS[hash]
}

export function makeIcon(title) {
  const clean = (title || '').trim()
  if (!clean) return '•'
  const parts = clean.split(/\s+/).filter(Boolean)
  if (parts.length === 1) {
    const word = parts[0]
    if (/^[^a-zA-Z0-9]/.test(word)) return word.slice(0, 1).toUpperCase()
    return word.slice(0, 2).toUpperCase()
  }
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export function emptyForm(defaultCategory = 'Inicios de sesión') {
  return {
    title: '',
    username: '',
    password: '',
    website: '',
    notes: '',
    category: defaultCategory,
    favorite: false,
  }
}

export function formFromItem(item) {
  const get = (label) => item.fields.find((f) => f.label === label)?.value || ''
  const username =
    get('Usuario') || get('Correo') || get('Correo electrónico') || get('Titular') || ''
  const password = get('Contraseña')
  const website = get('Sitio web')
  const notes = get('Nota') || get('Contenido') || get('Notas') || ''
  return {
    title: item.title || '',
    username,
    password,
    website,
    notes,
    category: item.category || 'Inicios de sesión',
    favorite: !!item.favorite,
  }
}

export function buildItemFromForm(form, existing) {
  const title = form.title.trim()
  const username = form.username.trim()
  const password = form.password.trim()
  const website = form.website.trim()
  const notes = form.notes.trim()
  const category = form.category || 'Inicios de sesión'
  const favorite = !!form.favorite

  const subtitle = username || website || category
  const icon = makeIcon(title)
  const color = existing?.color || pickColor(title || category)

  let fields
  if (category === 'Notas seguras') {
    fields = [
      { label: 'Contenido', value: notes || 'Nota ficticia sin contenido.', multiline: true },
      { label: 'Categoría', value: category },
    ]
  } else {
    fields = [
      { label: 'Usuario', value: username || '—' },
      { label: 'Contraseña', value: password || '—', secret: true },
      { label: 'Sitio web', value: website || '—' },
    ]
    if (notes) fields.push({ label: 'Nota', value: notes, multiline: true })
  }

  return {
    id: existing?.id || createId(),
    title: title || 'Sin título',
    subtitle,
    category,
    favorite,
    icon,
    color,
    fields,
  }
}
