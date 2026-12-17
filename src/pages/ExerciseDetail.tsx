import { useEffect } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router'
import CustomBadge from '@/features/exercises/components/CustomBadge'
import ExerciseHistory from '@/features/exercises/components/ExerciseHistory'
import ExerciseInstructions from '@/features/exercises/components/ExerciseInstructions'
import ExerciseSummary from '@/features/exercises/components/ExerciseSummary'
import Page, { pageScroller } from '@/components/Page'
import PageHeader from '@/components/PageHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useExercise } from '@/features/exercises/queries'
import { useAppNavigate } from '@/lib/navigation'
import { paths } from '@/routes'

const DEFAULT_TAB = 'resumen'

export default function ExerciseDetail() {
  const { id } = useParams()
  const exercise = useExercise(id)
  const nav = useAppNavigate()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? DEFAULT_TAB

  // Se llega desde una lista con scroll: empezar arriba
  // Llaves a propósito: scrollTo devuelve una promesa en Chrome reciente y React la tomaría por la limpieza
  useEffect(() => {
    pageScroller()?.scrollTo(0, 0)
  }, [id])

  if (!exercise) return <Navigate to={paths.exercises} replace />

  // Volver a donde venía (lista con sus filtros) o, si se abrió directo, al catálogo
  const back = () => nav.back(paths.exercises)

  return (
    <Tabs value={tab} onValueChange={(v) => setParams({ tab: v }, { replace: true })} className="h-full gap-0">
      <Page
        header={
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
        }
      >
        <TabsContent value="resumen">
          <ExerciseSummary exercise={exercise} />
        </TabsContent>
        <TabsContent value="historial">
          <ExerciseHistory exerciseId={exercise.id} />
        </TabsContent>
        <TabsContent value="indicaciones">
          <ExerciseInstructions exercise={exercise} />
        </TabsContent>
      </Page>
    </Tabs>
  )
}
