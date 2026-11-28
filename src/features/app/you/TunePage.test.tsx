import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { fakeAccount, TEST_ACCOUNT } from '../../../test/fakeAccount.ts'
import { renderApp, vancouverProfile } from '../../../test/renderApp.tsx'

afterEach(() => {
  localStorage.clear()
})

describe('Tune your feed', () => {
  it('saves the answers that aren’t part of onboarding, then goes back to You', async () => {
    const { user, router, account } = renderApp('/app/you/tune', {
      profile: vancouverProfile({ intents: ['cofounder'] }),
    })
    expect(screen.getByRole('heading', { name: 'Tune your feed' })).toBeInTheDocument()
    await user.click(screen.getByLabelText('Building my own thing'))
    await user.click(screen.getByRole('button', { name: 'Engineering' }))
    await user.click(screen.getByLabelText('I have an idea'))
    await user.click(screen.getByLabelText(/Doing something together/))
    await user.click(
      within(screen.getByRole('group', { name: 'I speak' })).getByRole('button', {
        name: 'English',
      }),
    )
    await user.click(
      within(screen.getByRole('group', { name: 'I’m learning' })).getByRole('button', {
        name: 'Japanese',
      }),
    )
    await user.click(screen.getByLabelText('Yes, I’m new here'))
    await user.click(screen.getByRole('button', { name: 'Step-free access' }))
    await user.click(screen.getByRole('button', { name: /Save/ }))

    expect(router.state.location.pathname).toBe('/app/you')
    expect(account.profiles.get(TEST_ACCOUNT.userId)).toMatchObject({
      workArea: 'building',
      projectRoles: ['engineering'],
      projectStage: 'idea',
      eventStyle: 'activity',
      languages: ['english'],
      learning: ['japanese'],
      newcomer: true,
      accessNeeds: ['step-free'],
    })
  })

  it('asks about a project only of people looking for a co-founder or collaborators', async () => {
    const profile = vancouverProfile({ projectRoles: ['operations'], projectStage: 'building' })
    const { user, account } = renderApp('/app/you/tune', { profile })
    expect(screen.queryByRole('heading', { name: 'The project side' })).not.toBeInTheDocument()
    await user.click(screen.getByLabelText('No, I’ve been here a while'))
    expect(screen.getByLabelText('No, I’ve been here a while')).toBeChecked()
    await user.click(screen.getByRole('button', { name: /Save/ }))
    expect(account.profiles.get(TEST_ACCOUNT.userId)).toMatchObject({
      newcomer: false,
      projectRoles: [],
      projectStage: null,
    })
  })

  it('says so, and keeps the answers, when saving fails', async () => {
    const account = fakeAccount({ account: TEST_ACCOUNT, profile: vancouverProfile() })
    const { user, router } = renderApp('/app/you/tune', { account })
    account.fail.saveProfile = true
    await user.click(await screen.findByRole('button', { name: 'Quieter venues' }))
    await user.click(screen.getByRole('button', { name: /Save/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('We couldn’t save your answers.')
    expect(router.state.location.pathname).toBe('/app/you/tune')
    await user.click(screen.getByRole('button', { name: 'Captions or hearing support' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
