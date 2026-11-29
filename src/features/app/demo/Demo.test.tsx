import { act, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { renderApp } from '../../../test/renderApp.tsx'
import { readDemo, setDemo, demoEvents } from '../../../data/demo/session.ts'
afterEach(() => {
  localStorage.clear()
})
it('starts from welcome, advances all screens, switches, resets and exits', async () => {
  const { user } = renderApp('/app/welcome')
  await user.click(await screen.findByRole('button', { name: 'Try the demo' }))
  expect(await screen.findByRole('heading', { name: 'Hi, Alex' })).toBeInTheDocument()
  expect(screen.getByLabelText('Demo controls')).toHaveTextContent('made-up people')
  await user.click(screen.getByRole('button', { name: 'Next →' }))
  expect(screen.getByRole('status')).toHaveTextContent('Skipped to')
  await user.selectOptions(screen.getByLabelText('Scenario'), 'new-in-town')
  expect(await screen.findByRole('link', { name: 'Kits Run Club' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Reset demo' }))
  expect(readDemo()?.offset).toBe(0)
  const session = readDemo()
  if (!session) throw new Error('no demo')
  const events = demoEvents()
  if (!events) throw new Error('no events')
  act(() => {
    setDemo({ ...session, offset: 99 * 86400000 })
  })
  expect(screen.getByText('No more demo beats')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Exit demo' }))
  expect(await screen.findByRole('button', { name: 'Try the demo' })).toBeInTheDocument()
})
it('offers the demo on sign in', async () => {
  const { user } = renderApp('/app/sign-in')
  await user.click(await screen.findByRole('button', { name: 'Try the demo' }))
  expect(await screen.findByLabelText('Demo controls')).toBeInTheDocument()
})
