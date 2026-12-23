# AGENTS.md

## Proyecto
- «Personal Vault»: prototipo educativo de diseño visual inspirado en la app de escritorio de 1Password, con nombre propio. **No usar el logo ni la marca de 1Password**.
- **Solo datos ficticios**: nunca guardar contraseñas reales ni datos personales reales.
- Alcance actual: **únicamente el diseño visual**, con 4 elementos de ejemplo: GitHub, Netflix, Correo y Nota segura de ejemplo. Los botones y campos forman parte del maquetado; no hace falta implementar aún lógica funcional completa (edición, búsqueda, auth).
- Antes de implementar, el usuario pide primero un plan paso a paso.

## Stack y comandos
- React + Vite; `npm install`, `npm run dev`, `npm run build` (sin tests ni lint configurados).
- `src/data/items.js` es la única fuente de los 4 elementos ficticios y siembra `localStorage` bajo la clave `personal-vault-items` si está vacío; `src/App.jsx` tiene los tres paneles y `src/components/Icons.jsx`, los SVG genéricos propios.

## Interfaz (etiquetas exactas en español)
- Izquierda: selector de bóveda arriba, buscador, «Todos los elementos», «Favoritos» y categorías «Inicios de sesión», «Notas seguras», «Tarjetas», «Identidades», «Contraseñas».
- Centro: lista de elementos con icono, título y subtítulo; fila seleccionada resaltada; botón «+ Nuevo elemento».
- Derecha: icono grande, título, campos con etiqueta pequeña y valor; contraseña oculta con puntos, botones «Mostrar» y «Copiar», y botón «Editar».
- Al copiar, mostrar un mensaje breve «Copiado».
- Estilo: **fondo oscuro**, limpio, esquinas redondeadas, tipografía sans-serif y azul como color de acento (contraste alto sobre el fondo oscuro).
