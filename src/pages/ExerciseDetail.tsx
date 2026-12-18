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

const DEFAULT_TAB = 'summary'

export default function ExerciseDetail() {
  const { id } = useParams()
  const exercise = useExercise(id)
  const nav = useAppNavigate()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? DEFAULT_TAB

  // Arrives from a scrolled list: start at the top
  // Braces on purpose: scrollTo returns a promise in recent Chrome and React would take it as the cleanup
  useEffect(() => {
    pageScroller()?.scrollTo(0, 0)
  }, [id])

  if (!exercise) return <Navigate to={paths.exercises} replace />

  // Go back to where it came from (list with its filters) or, if opened directly, to the catalog
  const back = () => nav.back(paths.exercises)

  return (
    <Tabs value={tab} onValueChange={(v) => setParams({ tab: v }, { replace: true })} className="h-full gap-0">
      <Page
        header={
          <PageHeader
            className="pb-0" // the tabs close the header; content sits right below them
            onBack={back}
            title={exercise.name}
            action={exercise.custom && <CustomBadge />}
          >
            {/* full bleed: the line and tabs go edge to edge */}
            <TabsList className="-mx-gutter w-[calc(100%+2rem)]">
              <TabsTrigger value="summary">Resumen</TabsTrigger>
              <TabsTrigger value="history">Historial</TabsTrigger>
              <TabsTrigger value="instructions">Indicaciones</TabsTrigger>
            </TabsList>
          </PageHeader>
        }
      >
        <TabsContent value="summary">
          <ExerciseSummary exercise={exercise} />
        </TabsContent>
        <TabsContent value="history">
          <ExerciseHistory exerciseId={exercise.id} />
        </TabsContent>
        <TabsContent value="instructions">
          <ExerciseInstructions exercise={exercise} />
        </TabsContent>
      </Page>
    </Tabs>
  )
}
