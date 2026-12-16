import { useEffect } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import CustomBadge from '@/components/CustomBadge'
import { navigateWithTransition } from '@/lib/navTransition'
import ExerciseHistory from '@/components/ExerciseHistory'
import ExerciseInstructions from '@/components/ExerciseInstructions'
import ExerciseSummary from '@/components/ExerciseSummary'
import PageHeader from '@/components/PageHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useExercises } from '@/exercises'

const DEFAULT_TAB = 'resumen'

export default function ExerciseDetail() {
  const { id } = useParams()
  const exercises = useExercises()
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? DEFAULT_TAB

  // Se llega desde una lista con scroll: empezar arriba
  // Llaves a propósito: scrollTo devuelve una promesa en Chrome reciente y React la tomaría por la limpieza
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  if (!exercises) return <p className="text-muted-foreground py-4 text-small">Cargando…</p>
  const exercise = exercises.find((e) => e.id === id)
  if (!exercise) return <Navigate to="/ejercicios" replace />

  // Volver a donde venía (lista con sus filtros) o, si se abrió directo, al catálogo
  const back = () => navigateWithTransition('back', () => (location.key !== 'default' ? navigate(-1) : navigate('/ejercicios')))

  return (
    <Tabs value={tab} onValueChange={(v) => setParams({ tab: v }, { replace: true })} className="gap-0">
      <PageHeader
        className="pb-0" // las pestañas cierran la cabecera; el contenido va pegado a ellas
        onBack={back}
        title={exercise.name}
        action={exercise.custom && <CustomBadge />}
      >
        {/* a sangre: la línea y las pestañas van de borde a borde */}
        <TabsList className="-mx-4 w-[calc(100%+2rem)]">
          <TabsTrigger value="resumen">Resumen</TabsTrigger>
          <TabsTrigger value="historial">Historial</TabsTrigger>
          <TabsTrigger value="indicaciones">Indicaciones</TabsTrigger>
        </TabsList>
      </PageHeader>

      <TabsContent value="resumen">
        <ExerciseSummary exercise={exercise} />
      </TabsContent>
      <TabsContent value="historial">
        <ExerciseHistory exerciseId={exercise.id} />
      </TabsContent>
      <TabsContent value="indicaciones">
        <ExerciseInstructions exercise={exercise} />
      </TabsContent>
    </Tabs>
  )
}
