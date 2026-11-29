import { TryDemo } from './demo/TryDemo.tsx'
import { useRef } from 'react'
import { Link, Navigate } from 'react-router'
import { ArrowIcon } from '../../components/ArrowIcon.tsx'
import { FireflyMark } from '../../components/FireflyMark.tsx'
import { HeroField } from '../landing/HeroField.tsx'
import { usePrefersReducedMotion } from '../landing/usePrefersReducedMotion.ts'
import { useAppState } from './appState.ts'
import { GateScreen } from './GateScreen.tsx'

/**
 * The first screen (v4 step 1): the night meadow from the landing page, one line on what Firefly
 * is, then sign up or log in. Nothing is asked here.
 */
export function WelcomePage() {
  const { gate, city } = useAppState()
  const meadowRef = useRef<HTMLDivElement>(null)
  const still = usePrefersReducedMotion()
  if (gate === 'loading') return <GateScreen gate="loading" />
  if (gate !== 'signed-out') return <Navigate to="/app" replace />
  return (
    <main className="welcome" id="main">
      <HeroField still={still} meadow={meadowRef} seed={1128} />
      <div ref={meadowRef} className="welcome__meadow" />
      <div className="welcome__copy">
        <p className="lockup">
          <FireflyMark className="lockup__mark" cropped />
          <span>Firefly</span>
        </p>
        <h1 className="welcome__title">Your people are out there. Let’s find them.</h1>
        <p className="lede">
          Tell Firefly what you enjoy and how you like to meet people. You’ll get a profile that
          reads like you, and events in {city.name} that fit it.
        </p>
      </div>
      <div className="welcome__foot">
        <Link className="btn btn--ink" to="/app/sign-in">
          <span>Get started</span>
          <ArrowIcon direction="right" />
        </Link>
        <Link className="text-link gate__alt" to="/app/sign-in?mode=login">
          I already have an account
        </Link>
        <p className="small small--muted welcome__note">
          All it takes is an email and a password. Your answers are private to you, and Firefly
          never uses your location.
        </p>
      </div>
      <TryDemo />
    </main>
  )
}
