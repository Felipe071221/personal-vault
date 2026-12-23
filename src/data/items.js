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

export function loadItems() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_ITEMS))
  } catch {
    // Si localStorage no está disponible, se usa el dataset de ejemplo en memoria.
  }
  return SAMPLE_ITEMS
}
