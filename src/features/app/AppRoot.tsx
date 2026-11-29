import { CircleEffects } from './circles/CircleEffects.tsx'
import { DemoBar } from './demo/DemoBar.tsx'
import { DemoBoundary } from './demo/DemoBoundary.tsx'
import { Outlet } from 'react-router'
import { AppStateProvider } from './AppStateProvider.tsx'
import './app.css'

/** Everything under /app: the attendee app (v4 launch flow). Always dark until light mode is designed. */
export function AppRoot() {
  return (
    <DemoBoundary>
      <AppStateProvider>
        <div className="app">
          <CircleEffects />
          <DemoBar />
          <Outlet />
        </div>
      </AppStateProvider>
    </DemoBoundary>
  )
}
