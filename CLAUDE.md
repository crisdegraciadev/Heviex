# Heviex

PWA personal de registro de entrenamientos para el iPhone 14 del usuario. Inspirada en las
funcionalidades de Hevy, **no en su aspecto**: el estilo visual es propio (ver "Diseño").
Toda la UI y el copy en español; comentarios de código en español.

## Stack y comandos

- Vite + React 19 + TypeScript, Tailwind v4, shadcn/ui (preset Nova, Radix), React Router, vite-plugin-pwa.
- `npm run dev` (expone en la red local: abrir `http://<IP>:5173` en Safari del iPhone) · `npm run build` · `npm run lint`.
- Antes de dar algo por hecho: `npm run build && npm run lint` sin errores.
- El service worker / instalación solo funciona con HTTPS (desplegar `dist/`); por IP local se prueba la UI.

## Git

- Repo: https://github.com/crisdegraciadev/Heviex (rama `main`, SSH con la clave personal).
- **Mensajes de commit en inglés y semánticos** ([Conventional Commits](https://www.conventionalcommits.org)):
  `type(scope): summary` en imperativo y minúscula, sin punto final. Tipos: `feat`, `fix`, `refactor`, `style`,
  `chore`, `docs`, `perf`, `test`, `build`. Scope opcional por área: `exercises`, `workout`, `ui`, `pwa`, `api`…
  Ej.: `feat(exercises): add custom exercise creation`.
- El código, comentarios y copy de la app siguen en español; solo los commits van en inglés.

## Datos y backend

- **Backend mockeado** en `src/api.ts` (localStorage), con firma async idéntica a la futura de Supabase.
  Al migrar solo cambia ese archivo; los componentes no tocan `localStorage` ni `fetch` directamente.
- Entreno en curso: `src/activeWorkout.ts` (solo en el dispositivo, sobrevive a que iOS cierre la app).
- Catálogo de ejercicios: `public/exercises.json` de **free-exercise-db** (dominio público), fotos servidas
  desde su repo de GitHub. Nombres e instrucciones en inglés; etiquetas (músculo, equipo, nivel) traducidas en `src/exercises.ts`.
- Notas personales: lista de notas por ejercicio (`listExerciseNotes`/`saveExerciseNote`/`deleteExerciseNote`). UI en `ExerciseNotes`:
  lista con chincheta (`Pin`) como viñeta, sin separadores, cada nota tocable + "Añadir nota"; crear/editar/eliminar en un `BottomSheet`.
- **Ejercicios custom**: `createExercise` en `api.ts`, `custom: true` en el tipo. Se marcan con `CustomBadge` ("CUSTOM",
  no "propio") y sin foto muestran el hueco discontinuo de `ExerciseThumb`.
- IDs con `uid()` de `src/lib/format.ts` (UUID v4 que funciona sin HTTPS; `crypto.randomUUID` no existe por IP local).
- `useEffect` siempre con cuerpo entre llaves si no devuelve limpieza: `useEffect(() => { window.scrollTo(0, 0) }, [])`.
  En Chrome reciente `scrollTo` devuelve una promesa y React la toma por la limpieza → "destroy is not a function" y pantalla en negro.
- Tiempos (cronómetro, descanso) siempre derivados de timestamps, nunca de contadores: iOS congela timers en segundo plano.

### Licencias de recursos (no negociable)

- **Nunca** usar, descargar ni scrapear imágenes, iconos o animaciones de Hevy.
- Iconos de músculos/equipo en `public/icons/` son de **RepDB** (licencia gratuita): exige el crédito visible
  "Exercise data by RepDB (repdb.co)" (está en Perfil: no quitarlo). Se pueden redimensionar/recortar/recolorear;
  **prohibido** usarlos como referencia o entrada de modelos generativos, y redistribuirlos como dataset.

## Diseño ("Suave + Técnico")

Referencia visual: lienzo https://claude.ai/artifact/Tnox673ricSY7nbkJQsN86 (pantalla "5 · Suave + Técnico").
Para cambios de diseño grandes, proponer primero en ese lienzo y luego implementar.

- **Solo tema oscuro.** Tokens en `src/index.css` (`:root` y `.dark` iguales). Usar siempre los tokens de Tailwind
  (`bg-background`, `bg-muted`, `text-primary`, `border-border`, `bg-nav`…), nunca hex sueltos en componentes.
- **Acento único `--primary` (#B4A7FF, lavanda)**. El usuario querrá poder cambiarlo desde ajustes: todo lo que sea
  "acento" debe salir de `primary` (`text-primary`, `bg-primary/15` para tintes, `border-primary`).
- Tipografía: Plus Jakarta Sans (`font-sans`) para UI y nombres; **JetBrains Mono en mayúsculas** (`font-mono uppercase` + `text-control`/`text-label`/`text-micro`)
  para datos y etiquetas: contadores, músculo · equipo, botones de filtro, pestañas, títulos de sección.
- **Escala tipográfica** (tokens en `src/index.css`; no usar `text-[Npx]`, `text-xs/sm/base…` ni `tracking-*` sueltos):
  | Clase | Tamaño | Uso |
  |---|---|---|
  | `text-display` | 32 / 800 | título de página |
  | `text-title` | 24 / 800 | título de subpágina |
  | `text-heading` | 17 / 700 | título de bloque (entreno, hoja) |
  | `text-body` | 15 | texto principal, nombres de fila (`font-bold`), datos numéricos |
  | `text-small` | 14 | texto secundario, vacíos, opciones |
  | `text-control` | 12 mono | pestañas, botones de filtro |
  | `text-label` | 11 mono | eyebrow, `SectionLabel`, meta (músculo · equipo), fechas |
  | `text-micro` | 10 mono | barra de pestañas, cabeceras de tabla, badges |
  Los mono van en mayúsculas (`font-mono … uppercase`) y ya llevan su tracking. Un tamaño nuevo se añade a la escala
  **y** a `createCn` en `src/lib/utils.ts` (si no, tailwind-merge lo toma por color y lo borra al combinarlo con `text-primary`).
- `cn` siempre desde `@/lib/utils`. Al añadir un componente de shadcn, cambiar su `import { cn } from "cn"` por ese.
- Radios bajos (el usuario no quiere esquinas muy redondeadas): `rounded-lg` 10px campos y botones, `rounded-md` 8px miniaturas,
  `rounded-sm` etiquetas. Sin cápsulas salvo el círculo del icono en `OptionGrid`.
- Listas: filas sobre el fondo separadas por línea fina (`border-b`, la lista lleva `border-t`), **sin tarjetas y sin números de fila**.
  Fotos de ejercicio en gris (`grayscale`) en las listas.

## Componentes (reutilizar antes de crear; todo componentizado)

| Necesito… | Uso |
|---|---|
| Campo de texto | `Input` (`ui/input.tsx`; `fieldClass` = aspecto común de todo campo: h-11, rounded-lg, bg-muted, sin borde) |
| Buscador | `SearchInput` (prompt `>` en el acento) |
| Botón grande / táctil | `Button size="lg"` o `size="icon-lg"` (44px) |
| Acción con acento suave (crear, filtro activo) | `Button variant="tint"` |
| Cabecera de página | `PageHeader` (`title`, `eyebrow` en mono, `action` a la derecha, hijos = buscador/filtros/pestañas; con `onBack` es subpágina: botón volver y título más pequeño) |
| Título de sección | `SectionLabel` (mono, mayúsculas, gris) |
| Pestañas dentro de una página | `Tabs`/`TabsList`/`TabsTrigger` de `ui/tabs.tsx` (variante `line` por defecto, ya con el estilo de la app); el `TabsList` va como hijo de `PageHeader` |
| Texto largo | `Textarea` (mismo aspecto que `Input`) |
| Hoja desde abajo | `BottomSheet` (shadcn Drawer/vaul; `tall`, `header`, `footer` fijo) |
| Filtro | `FilterSheet`: botón con badge del nº activo → hoja con `OptionGrid`, borrador + "Eliminar filtros"/"Mostrar N resultados". Los filtros activos **no** se listan fuera de la hoja |
| Elegir entre opciones con icono | `OptionGrid` (simple o múltiple, lo decide `onToggle`); grupos en `components/exerciseOptions.tsx` |
| Historial de series | `ExerciseHistory`: línea de tiempo (punto `bg-primary` + línea vertical) por entreno; tabla SERIE · KG · REPS con filas pares en `bg-muted`, mejor serie en el acento |
| Fila / miniatura de ejercicio | `ExerciseRow`, `ExerciseThumb`, `CustomBadge`, fotos animadas `ExercisePoses` |

Navegación:
- Los detalles son **páginas con ruta**, no hojas: p. ej. `/ejercicios/:id` (`pages/ExerciseDetail.tsx`, pestañas Resumen · Historial · Indicaciones;
  la pestaña activa va en `?tab=`). Siguen dentro de `TabLayout`, y la pestaña de la barra sigue activa en las subpáginas.
- Una lista que abre detalles guarda su estado para el "volver": búsqueda y filtros en la URL (`useSearchParams`, con `replace`)
  y la posición del scroll en `sessionStorage` (ver `pages/Exercises.tsx`). El detalle hace `scrollTo(0, 0)` al entrar.
- `BottomSheet` es para acciones y selección (filtros, crear, elegir), no para ver detalle.
- **Navegar siempre con `navigateWithTransition(dirección, () => navigate(…))`** (`src/lib/navTransition.ts`, View Transitions nativas):
  `'forward'` al abrir un detalle (entra desde la derecha, 0,25 s), `'back'` al volver, `'tab'` entre pestañas (fundido de
  0,1 s). La barra de pestañas no se anima (`view-transition-name: tabbar`). Listas largas: filas con
  `content-visibility: auto` y primer render solo de las filas visibles (el resto tras la animación; ver `pages/Exercises.tsx`). Las animaciones están en `index.css`.

Arranque:
- `main.tsx` no pinta la app hasta que `preloadApp()` (`src/preload.ts`) tiene catálogo, fuentes, iconos y primeras miniaturas
  (máx. 4 s); mientras, se ve el `#splash` de `index.html` y en iOS la imagen `public/splash-1170x2532.png` (`scripts/splash-png.py`).
  Así `useExercises()` ya tiene datos en el primer render: nada de "Cargando…" al abrir.

Reglas móviles:
- **Nunca `<select>` nativo ni desplegables**: opciones en `BottomSheet` (`FilterSheet`/`OptionGrid`).
- Zonas seguras con `env(safe-area-inset-*)` (notch arriba, barra de inicio abajo); objetivos táctiles ≥ 44px.
- Campos con letra ≥ 16px (`text-base`) o iOS hace zoom; `maximum-scale=1` ya está en `index.html`.
- Barra de pestañas fija a todo el ancho (no flotante): `TabLayout` en `src/App.tsx`. El entreno activo
  (`/entrenamiento/activo`) va a pantalla completa, sin barra.
- Si shadcn no tiene un patrón móvil, se construye una vez como componente compartido en `src/components/`.
