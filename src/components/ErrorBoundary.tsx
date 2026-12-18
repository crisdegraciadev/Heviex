import { Component, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

// If rendering blows up, better a notice with "Recargar" than a black screen
export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-group px-gutter text-center">
        <p className="text-heading">Algo ha fallado</p>
        <p className="text-muted-foreground text-small">{this.state.error.message}</p>
        <Button size="lg" onClick={() => location.reload()}>
          Recargar
        </Button>
      </div>
    )
  }
}
