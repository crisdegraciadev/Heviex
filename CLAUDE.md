# Heviex

PWA personal de registro de entrenamientos para el iPhone 14 del usuario. Inspirada en las
funcionalidades de Hevy, **no en su aspecto**: el estilo visual es propio (ver "Diseño").
**Código en inglés** (identificadores, comentarios, títulos de tests, rutas URL, SQL); **la UI y el copy, en español**
(textos visibles, `aria-label`, placeholders, mensajes de error que se muestran). Esta documentación sigue en español.

## Stack y comandos

- Vite + React 19 + TypeScript, Tailwind v4, shadcn/ui (preset Nova, Radix), React Router, vite-plugin-pwa.
- `npm run dev` (expone en la red local: abrir `http://<IP>:5173` en Safari del iPhone) · `npm run build` · `npm run lint`
  · `npm test` (Vitest) · `npm run test:e2e` (Playwright) · **`npm run check`** (todo lo anterior).
- Antes de dar algo por hecho: **`npm run check` sin errores**.
- El service worker / instalación solo funciona con HTTPS; por IP local se prueba la UI.

## Despliegue (GitHub Pages)

- https://crisdegraciadev.github.io/Heviex/ — se publica solo en cada push a `main` (`.github/workflows/deploy.yml`)
  si pasa `npm run check`. En Settings → Pages, la fuente debe ser "GitHub Actions".
- La app vive en la subruta `/Heviex/` (`base` en `vite.config.ts`, solo en build; en dev, raíz). Por eso:
  rutas a `public/` siempre con `import.meta.env.BASE_URL` (nunca `"/icons/…"`), el router usa `basename` y el
  manifest `start_url`/`scope` relativos. `404.html` = copia de `index.html` para que recargar una subpágina funcione.

## Backend (Supabase)

- Proyecto `spcvqktmakdnsesalbxb`. Esquema en `supabase/migrations/*.sql` (se pega en el SQL Editor): tablas `workouts`,
  `exercise_notes`, `custom_exercises` con `user_id` (= `auth.uid()` por defecto) y RLS "solo el dueño". El catálogo sigue estático.
- Cliente en `src/api/supabase.ts` (`db`, `must`). Cada función de `src/api/*` tiene dos ramas: `if (db)` Supabase, si no localStorage.
  **Sin variables de entorno no hay backend**: Vitest, Playwright (`env` vacías en sus configs) y `npm run dev` sin `.env.local`.
- Variables: `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` en `.env.local` (no se sube; plantilla en `.env.example`) y en
  GitHub → Settings → Secrets and variables → Actions → **Variables** (las usa el build de `deploy.yml`). La publishable key es
  pública; **nunca** la secret/`service_role` en la app ni en el repo.
- **Sin login** (por decisión del usuario, de momento): `startSession()` (`api/auth.ts`, desde `preload.ts`) crea un usuario
  **anónimo** de Supabase por dispositivo (requiere "Allow anonymous sign-ins") y en esa primera sesión `uploadLocalData()` sube lo que
  hubiera en localStorage. Para añadir login: vincular un email a ese usuario (`updateUser`) con código de 6 dígitos, no enlace mágico
  (en la PWA de iOS se abriría en Safari).
- Tests del modo Supabase: `vi.mock('@/api/supabase', …)` con el falso en memoria `src/test/supabaseFake.ts`.

## Git

- Repo: https://github.com/crisdegraciadev/Heviex (rama `main`, SSH con la clave personal).
- **Mensajes de commit en inglés y semánticos** ([Conventional Commits](https://www.conventionalcommits.org)):
  `type(scope): summary` en imperativo y minúscula, sin punto final. Tipos: `feat`, `fix`, `refactor`, `style`,
  `chore`, `docs`, `perf`, `test`, `build`. Scope opcional por área: `exercises`, `workout`, `ui`, `pwa`, `api`…
  Ej.: `feat(exercises): add custom exercise creation`.
- Commits en inglés, como el código; solo el copy de la UI va en español.

## Arquitectura

```
src/
  api/                 ÚNICO sitio que toca Supabase/localStorage/fetch; cada función: rama `if (db)` Supabase, si no localStorage
    supabase.ts        cliente (`db`), `must()` · auth.ts sesión anónima · storage.ts readJson/writeJson
    exercises.ts notes.ts routines.ts workouts.ts   un archivo por dominio
  features/<dominio>/  todo lo de una funcionalidad
    queries.ts         hooks de datos (TanStack Query): consultas y mutaciones con su invalidación
    labels.ts search.ts …   lógica y textos del dominio
    components/        componentes del dominio (p. ej. ExerciseRow, ExerciseNotes)
  pages/               una por ruta; componen features y componentes compartidos
  components/          compartidos sin dominio (PageHeader, BottomSheet, FilterSheet…) y ui/ (shadcn)
  lib/                 utilidades: format, navigation, queryClient, queryKeys, useRestoredList, utils (cn)
  routes.ts            rutas (`paths`); nunca strings de ruta sueltos
  preload.ts           precarga del arranque · devSeed.ts datos de prueba (solo dev, sin backend) · devSeedRoutine.ts (`?seed=<rutina>`: 12 entrenos ficticios de esa rutina, solo dev)
```

- **Flujo de datos:** componente → hook de `features/*/queries.ts` → `src/api/*`. Los componentes nunca importan `@/api`.
  Al migrar a Supabase solo cambia `src/api/*`. **Todas las claves de caché en `lib/queryKeys.ts`** (`keys.*`), nunca arrays sueltos;
  cada mutación invalida las que afecta (p. ej. guardar un entreno invalida `keys.workouts` y `keys.history.all`); si devuelve la promesa de invalidación, `mutateAsync` espera al refresco.
- Lo que el arranque precarga (catálogo) se lee con `useSuspenseQuery` (sin estados de carga); lo demás con `useQuery`.
- `ErrorBoundary` en `App.tsx`: un fallo de render muestra "Algo ha fallado · Recargar", no pantalla en negro.
- Nueva funcionalidad = `features/<dominio>/` + funciones en `src/api/<dominio>.ts` + hooks en su `queries.ts` + página + ruta en `routes.ts` + tests.

## Tests (obligatorios)

**Todo lo nuevo o cambiado lleva sus tests en el mismo cambio**, y `npm run check` debe pasar antes de commitear.
- **Vitest + Testing Library** (`src/**/*.test.ts(x)`, jsdom, rápidos): lógica (`lib/`, `features/*/search…`), backend mock
  (`src/api/api.test.ts`), componentes y páginas. Junto al archivo que prueban.
  - `renderApp(ruta)` (`src/test/render.tsx`) monta la app real con `MemoryRouter` y caché nueva; `getByTestId('url')` da la URL.
  - `renderWithProviders(<Componente/>)` para un componente suelto. Datos: `src/test/fixtures.ts` (mini catálogo, `workout()`, `set()`).
  - `setup.ts` limpia localStorage/sessionStorage antes de cada test y simula `/exercises.json` y APIs que jsdom no tiene.
  - Probar como el usuario: roles y textos visibles (`getByRole`, `getByText`), no clases ni estructura interna.
- **Playwright** (`e2e/*.spec.ts`, Chrome instalado, viewport iPhone 14) contra `npm run dev` (con `devSeed`): lo que jsdom no
  ve: arranque/splash, View Transitions, scroll al volver, persistencia tras recargar.
  Proyecto `pages` (`e2e/pages.spec.ts`): el build de producción servido en `/Heviex/` (`vite preview`), para cazar rutas
  absolutas sin `BASE_URL` y comprobar enlaces directos.
- Datos de prueba siempre ficticios.

## Datos

- Entreno en curso: `features/workout/activeWorkout.ts` (solo en el dispositivo, sobrevive a que iOS cierre la app).
- Catálogo de ejercicios: `public/exercises.json` de **free-exercise-db** (dominio público), fotos servidas
  desde su repo de GitHub. Nombres e instrucciones en inglés; etiquetas (músculo, equipo) traducidas en `features/exercises/labels.ts`.
- **Progreso de una rutina**: gráfico bajo "Empezar entreno" (`RoutineProgress`, SVG propio sin librerías): volumen / repeticiones / duración por entreno terminado con ese `routineId`, en 3 meses / 1 año / siempre (`features/routines/progress.ts`). El dato destacado va en `text-body` negrita, nunca más grande que el título de sección. Una serie en el acento, sin leyenda; escala ajustada a los datos; tocar o arrastrar muestra el punto; tabla oculta para lectores de pantalla. Métrica con `Segmented` (`components/Segmented.tsx`) bajo el gráfico; periodo en un botón `outline` junto al dato que abre un `OptionsSheet` de elección (`selected`: tinte + ✓).
- **Rutinas**: "Empezar entreno" en el detalle crea el entreno en curso con `workoutFromRoutine` (nunca pisa uno ya empezado: lleva a él). Plantillas `Routine` (ejercicios con series objetivo kg/reps, sin ✓ ni "anterior": eso será del entreno) en `api/routines.ts`
  (tabla `routines`). Reglas (en `saveRoutine` y en la BD, `*_routine_constraints.sql`): nombre obligatorio y único sin distinguir mayúsculas, al menos un ejercicio. Errores de BD con código propio → mensaje en español vía `must(res, { '23505': … })`. Pestaña Entreno = listado (`pages/Workout.tsx`) → detalle `/workout/routines/:id` → editor `/new` y `/:id/edit` (`pages/RoutineEdit.tsx`).
- Notas personales: lista de notas por ejercicio (`api/notes.ts`, hooks `useExerciseNotes`/`useExerciseNoteMutations`). UI en `ExerciseNotes`:
  lista con chincheta (`Pin`) como viñeta, sin separadores, cada nota tocable + "Añadir nota"; crear/editar/eliminar en un `BottomSheet`.
- **Ejercicios custom**: `createExercise` en `api/exercises.ts` (hook `useCreateExercise`), `custom: true` en el tipo. Se marcan con `CustomBadge` ("CUSTOM",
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
- **Escala de espaciado** (tokens en `src/index.css`, registrados en `cn`): todo espaciado de maquetación (márgenes, `gap`,
  `space-*`, padding de página/sección) usa **solo** estos nombres, elegidos por **intención**, no por el número más cercano.
  No usar `gap-3`, `mt-5`, `space-y-7`… sueltos:
  | Token | px | Intención |
  |---|---|---|
  | `stack` | 4 | líneas de un mismo bloque de texto (nombre ↔ meta, título ↔ fecha) |
  | `row` | 8 | hermanos: filas de series, opciones, botones juntos, rejilla de filtros, botón justo tras una lista de filas |
  | `group` | 12 | un elemento ↔ su contenido: miniatura ↔ texto, título de bloque ↔ su tabla, etiqueta ↔ campo, padding vertical de fila (`py-group`), acción que sigue a un formulario ("Añadir ejercicio") |
  | `gutter` | 16 | margen lateral de página y de hoja (`px-gutter`) |
  | `section` | 24 | cabecera ↔ contenido (`pt-section`), entre secciones, vacíos, final de página (`pb-section`), acción aislada al final de una página de lectura ("Eliminar rutina") |
  | `block` | 32 | entre bloques grandes repetidos: ejercicios del editor de rutinas. Con tablas a todo el ancho (detalle de rutina, historial) no hay hueco: la franja del título (`py-row`) separa una tabla de la siguiente |
  Exentos: el interior de primitivas (`ui/*`, padding de campos y botones, celdas de tabla, badges), ajustes ópticos de 1–2 px
  (`-ml-3` del botón volver, offsets de la línea de tiempo), tamaños (`h-11`, `size-*`) y las zonas seguras.
  Un espaciado nuevo se añade a la escala **y** al `theme.spacing` de `createCn` en `src/lib/utils.ts`.
- **Iconos sueltos**: en filas, opciones y botones el icono va solo, sin caja, círculo ni badge de fondo (salvo `OptionGrid`).
- **Patrones estandarizados**: antes de inventar un estilo, buscar el token o componente que ya lo resuelve (tipografía, espaciado,
  variantes de botón, `Page`/`PageHeader`, `BottomSheet`…). Si un patrón nuevo se repite, se convierte en token o componente
  compartido y se documenta aquí en el mismo cambio.
- `cn` siempre desde `@/lib/utils`. Al añadir un componente de shadcn, cambiar su `import { cn } from "cn"` por ese.
- Radios bajos (el usuario no quiere esquinas muy redondeadas): `rounded-lg` 10px campos y botones, `rounded-md` 8px miniaturas,
  `rounded-sm` etiquetas. Sin cápsulas salvo el círculo del icono en `OptionGrid`.
- Listas: filas sobre el fondo separadas por línea fina **solo entre filas** (`divide-y` en la lista; nada encima de la primera ni
  debajo de la última; las filas no llevan borde), **sin tarjetas y sin números de fila**.
  Fotos de ejercicio en gris (`grayscale`) en las listas.

## Componentes (reutilizar antes de crear; todo componentizado)

| Necesito… | Uso |
|---|---|
| Campo de texto | `Input` (`ui/input.tsx`; `fieldClass` = aspecto común de todo campo: h-11, rounded-lg, bg-muted, sin borde) |
| Buscador | `SearchInput` (prompt `>` en el acento) |
| Botón grande / táctil | `Button size="lg"` o `size="icon-lg"` (44px). Botones con texto siempre con fondo: acción principal `default`, secundaria `secondary`, ligera `outline` (p. ej. nº de serie y "Añadir serie" en el editor de rutinas), borrar `destructive`; **`ghost` solo para iconos** (volver, editar, quitar) |
| Acción con acento suave (crear, filtro activo) | `Button variant="tint"` |
| Pantalla (toda página) | `Page header={<PageHeader…/>}`: cabecera fija y solo el contenido con scroll; el documento no hace scroll (`pageScroller()` para leer/mover el scroll) |
| Cabecera de página | `PageHeader` (`title`, `eyebrow` en mono, `action` a la derecha, hijos = buscador/filtros/pestañas; con `onBack` es subpágina: botón volver y título más pequeño) |
| Título de sección | `SectionLabel` (mono, mayúsculas, gris) para etiquetas de grupo; si debajo hay tablas o bloques con cabeceras mono (p. ej. "Ejercicios" en el detalle de rutina), un `h2` `text-heading` para que la jerarquía se lea |
| Pestañas dentro de una página | `Tabs`/`TabsList`/`TabsTrigger` de `ui/tabs.tsx` (variante `line` por defecto, ya con el estilo de la app); el `TabsList` va como hijo de `PageHeader` |
| Texto largo | `Textarea` (mismo aspecto que `Input`) |
| Error de una acción (guardar, borrar…) | Toast de Sonner (`ui/sonner.tsx`, `<Toaster/>` en `AppRoutes`). Toda mutación fallida lo muestra sola (`toastMutationErrors` en `lib/queryClient.ts`): **no pintar errores en la página**. Mensajes en español; los de Supabase se traducen en `must()` |
| Hoja desde abajo | `BottomSheet` (shadcn Drawer/vaul; `tall`, `header`, `footer` fijo). En el `footer`, botones con fondo (`default`/`secondary`/`destructive`), **nunca `ghost`**. Opciones dentro de una hoja sin separadores: filas espaciadas y la elegida con `bg-primary/10` |
| Acciones de una página o elemento (editar, eliminar…) | Botón `⋯` (`Ellipsis`, ghost) en la cabecera → `OptionsSheet` (`components/OptionsSheet.tsx`): sin cabecera visible (`hideTitle`), filas de 48px con `row` entre ellas y `gutter` entre icono y texto, icono suelto (sin caja ni badge) + texto, sin separadores, la destructiva en rojo. Nada de botones sueltos de editar/eliminar en la página. Eliminar abre después su hoja de confirmación |
| Buscar en la biblioteca | `ExerciseSearch` (buscador + filtros Equipo/Músculos, `ExerciseFilters`): página Ejercicios (en la URL) y `ExercisePickerSheet` (en estado) |
| Filtro | `FilterSheet`: botón con badge del nº activo → hoja con `OptionGrid`, borrador + "Eliminar filtros"/"Mostrar N resultados". Los filtros activos **no** se listan fuera de la hoja |
| Elegir entre opciones con icono | `OptionGrid` (simple o múltiple, lo decide `onToggle`); grupos en `features/exercises/components/exerciseOptions.tsx` |
| Historial de series | `ExerciseHistory`: línea de tiempo (punto `bg-primary` + línea vertical) por entreno; título del entreno en una franja `bg-card` a todo el ancho (`border-y`) y debajo la tabla SERIE · KG · REPS, también a todo el ancho y sobre el fondo: cabecera y filas sin separadores, filas pares con un fondo muy sutil (`even:bg-muted/40`), `pb-row` bajo la tabla y el nº de serie como `SetTag` (`components/SetTag.tsx`; en el acento la serie A o la mejor serie). Igual en el detalle de rutina (franja = miniatura + nombre del ejercicio, `RoutineSets` debajo), mejor serie en el acento |
| Rutinas | `features/routines/`: `RoutineRow` (lista), `RoutineSets` (series SERIE · KG · REPS de solo lectura), `RoutineExerciseEditor` (campos kg/reps; el nº de serie es un botón → `SetSheet`: normal / aproximación "A" / eliminar; `setLabels` numera sin contar las A), `ExercisePickerSheet` (elegir ejercicio del catálogo); edición con `draft.ts` (kg/reps como texto, `parseAmount`) |
| Entreno en curso | `pages/ActiveWorkout.tsx` + `features/workout/components/ExerciseBlock.tsx`: mismas celdas kg/reps que el editor de rutinas (`cell` de `RoutineExerciseEditor`), `SetTag` (en el acento si está hecha), ✓ `default`/`secondary`, fila hecha `bg-primary/10`; descanso en barra `sticky` abajo; terminar/descartar en `BottomSheet` |
| Fila / miniatura de ejercicio | `ExerciseRow` (en listas y como cabecera de ejercicio: `detail` cambia lo que va tras el músculo, `chevron`, `className` para la franja; el detalle de rutina la usa con "N series"), `ExerciseThumb`, `CustomBadge`, fotos animadas `ExercisePoses` |

Navegación:
- Los detalles son **páginas con ruta**, no hojas: p. ej. `/exercises/:id` (`pages/ExerciseDetail.tsx`, pestañas Resumen · Historial · Indicaciones;
  la pestaña activa va en `?tab=summary|history|instructions`). Siguen dentro de `TabLayout`, y la pestaña de la barra sigue activa en las subpáginas.
- Una lista que abre detalles guarda su estado para el "volver": búsqueda y filtros en la URL (`useSearchParams`, con `replace`)
  y scroll + primer render parcial con `useRestoredList(clave, altoFila)` (`lib/useRestoredList.ts`): `saveScroll()` antes de
  navegar y pintar `results.slice(0, limit)`. El detalle hace `pageScroller()?.scrollTo(0, 0)` al entrar.
- `BottomSheet` es para acciones y selección (filtros, crear, elegir), no para ver detalle.
- **Navegar siempre con `useAppNavigate()`** (`lib/navigation.ts`, View Transitions nativas): `push(paths.x)` al abrir un
  detalle (entra desde la derecha, 0,25 s), `back(fallback)` al volver, `tab(to)` entre pestañas (fundido de 0,1 s).
  La barra de pestañas no se anima (`view-transition-name: tabbar`). Listas largas: filas con `content-visibility: auto`.
  Las animaciones están en `index.css`.

Arranque:
- `main.tsx` no pinta la app hasta que `preloadApp()` (`src/preload.ts`) tiene catálogo, fuentes, iconos y primeras miniaturas
  (máx. 4 s); mientras, se ve el `#splash` de `index.html` y en iOS la imagen `public/splash-1170x2532.png` (`scripts/splash-png.py`).
  Los datos van a la caché de TanStack Query (`ensureQueryData`): `useExercises()` los tiene en el primer render.

Reglas móviles:
- **Pantalla fija como app nativa**: `html/body` sin scroll y `#root` fijo (`index.css`); cada página con `Page`. Así la barra de
  pestañas va en el flujo (sin `position: fixed`, que en PWAs de iOS 26 deja hueco abajo) y la barra de scroll sale solo en el contenido.
- **Nunca `<select>` nativo ni desplegables**: opciones en `BottomSheet` (`FilterSheet`/`OptionGrid`).
- Zonas seguras con `env(safe-area-inset-*)` (notch arriba, barra de inicio abajo); objetivos táctiles ≥ 44px.
- Campos con letra ≥ 16px (`text-base`) o iOS hace zoom; `maximum-scale=1` ya está en `index.html`.
- Barra de pestañas fija a todo el ancho (no flotante): `TabLayout` en `src/App.tsx`. El entreno activo
  (`/workout/active`) va a pantalla completa, sin barra.
- Si shadcn no tiene un patrón móvil, se construye una vez como componente compartido en `src/components/`.
