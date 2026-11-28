import { act, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { loadDraft, saveDraft } from '../../../data/onboardingDraft.ts'
import { emptyDraft, type Draft, type StepId } from '../../../lib/onboarding.ts'
import { fakeAccount, TEST_ACCOUNT } from '../../../test/fakeAccount.ts'
import { NOW } from '../../../test/fixtures.ts'
import { renderApp, vancouverProfile } from '../../../test/renderApp.tsx'

afterEach(() => {
  localStorage.clear()
})

const index = () => screen.getByRole('progressbar', { name: 'Your Firefly profile' })
const sentence = () => screen.getByRole('heading', { level: 1 })

/** A draft with the required answers in, as a person would have by the interests screen. */
const started: Draft = {
  ...emptyDraft(),
  adult: true,
  pledge: true,
  firstName: 'Sam',
  interests: ['trivia', 'yoga', 'hiking'],
}

/** Opens `step` mid-onboarding with `draft` already on the device. */
async function resume(step: StepId, draft: Draft = started) {
  const account = fakeAccount({ account: TEST_ACCOUNT })
  account.control.holdLoad = true
  const rendered = renderApp(`/app/start/${step}`, { account })
  saveDraft(draft, step)
  await act(async () => {
    account.release()
    await Promise.resolve()
  })
  return { ...rendered, account }
}

describe('onboarding', () => {
  it('writes the profile as the person answers, then saves it and shows the feed', async () => {
    const { user, router, account } = renderApp('/app/start/name', { signedIn: true })
    const next = (name: RegExp | string = /^Continue/) =>
      user.click(screen.getByRole('button', { name }))

    // Hello: a first name, typed into the sentence
    expect(await screen.findByLabelText('Your first name')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument()
    expect(index()).toHaveAttribute('aria-valuetext', 'Getting started')
    expect(screen.getByRole('button', { name: /Continue/ })).toBeDisabled()
    await user.type(screen.getByLabelText('Your first name'), '  Sam ')
    await next()

    // 18+ and the pledge, both required, filling the sentence as they're ticked
    expect(sentence()).toHaveTextContent('I’m 18 or older, and here with good intent.')
    expect(sentence()).toHaveFocus()
    const go = screen.getByRole('button', { name: /Continue/ })
    await user.click(screen.getByLabelText('I’m 18 or older'))
    expect(go).toBeDisabled()
    await user.click(screen.getByLabelText(/good intent/))
    await next()

    // Interests: 3 to 8, then the ones that matter most
    expect(index()).toHaveAttribute('aria-valuetext', 'Interests, 1 of 6')
    expect(screen.getByText(/picked\. Tap at least 3, up to 8\./)).toBeInTheDocument()
    for (const name of ['Board games', 'Pottery'])
      await user.click(screen.getByRole('button', { name }))
    expect(screen.getByRole('button', { name: /Continue/ })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Hiking' }))
    expect(screen.getByText(/of 8 picked\./)).toBeInTheDocument()
    expect(sentence()).toHaveTextContent('I’m into board games, pottery and hiking.')
    await next()

    expect(screen.getByRole('button', { name: /Skip/ })).toBeInTheDocument()
    const mine = within(screen.getByRole('group', { name: 'Your interests' }))
    expect(mine.getAllByRole('button')).toHaveLength(3)
    await user.click(mine.getByRole('button', { name: 'Pottery' }))
    expect(sentence()).toHaveTextContent('Most of all, pottery.')
    await next()

    // Personality, social energy and intentions: scenarios, never labels
    expect(index()).toHaveAttribute('aria-valuetext', 'Personality, 2 of 6')
    expect(index()).toHaveAttribute('aria-valuenow', '1')
    await user.click(screen.getByLabelText('I’d rather have one meaningful conversation'))
    expect(sentence()).toHaveTextContent(
      'Somewhere I know no one, I’d look for one meaningful conversation.',
    )
    await next()
    await user.click(screen.getByLabelText('Someone who plans ahead'))
    await next()
    await user.click(screen.getByLabelText('A relaxed café conversation'))
    await next()
    await user.click(screen.getByLabelText(/A small group/))
    await next()
    await user.click(screen.getByRole('button', { name: 'A co-founder' }))
    await next()
    await user.click(screen.getByLabelText('A regular community I belong to'))
    await next()

    // Lifestyle: when, and where (neighbourhoods, never a distance)
    await user.click(screen.getByRole('button', { name: 'Weekday evenings' }))
    await user.click(screen.getByLabelText('Every couple of weeks'))
    expect(sentence()).toHaveTextContent(
      'I’m usually free weekday evenings, going out every couple of weeks.',
    )
    await next()
    expect(screen.getByLabelText('Under $20')).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Gastown' }))
    await user.click(screen.getByLabelText('Free only'))
    await next()

    // Experiences: what to try, and the wish in their own words
    await user.click(screen.getByRole('button', { name: 'Climbing' }))
    await next()
    await user.type(screen.getByLabelText('I’ve always wanted to…'), 'learn to ski')
    await user.type(screen.getByLabelText('…but'), 'nobody I know skis')
    await next()

    // Meet your Firefly
    expect(screen.getByRole('heading', { name: 'This is your kind of spark, Sam.' })).toBeVisible()
    expect(index()).toHaveAttribute('aria-valuetext', 'All six done')
    const sparks = within(screen.getByRole('list', { name: 'Your sparks' }))
    expect(sparks.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Maker at heart',
      'Meaningful conversations',
      'Here for community',
    ])
    expect(screen.getByText(/learn to ski/)).toBeInTheDocument()
    const preview = within(screen.getByRole('list', { name: 'What a pod-mate would see' }))
    expect(preview.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Pottery',
      'A co-founder',
    ])
    await next(/Show my first events/)

    expect(router.state.location.pathname).toBe('/app/feed')
    expect(await screen.findByRole('heading', { name: 'Hi, Sam' })).toBeInTheDocument()
    expect(account.profiles.get(TEST_ACCOUNT.userId)).toEqual({
      firstName: 'Sam',
      cityId: 'vancouver',
      intents: ['cofounder'],
      workArea: null,
      projectRoles: [],
      projectStage: null,
      interests: ['board-games', 'pottery', 'hiking'],
      topInterests: ['pottery'],
      eventStyle: null,
      groupSize: 'small',
      approach: 'one-good',
      planning: 'planner',
      saturday: 'cafe',
      connectionShape: 'community',
      languages: [],
      learning: [],
      freeTimes: ['weekday-evenings'],
      pace: 'fortnightly',
      neighbourhoods: ['Gastown'],
      budget: 'free',
      newcomer: null,
      accessNeeds: [],
      tryActivities: ['climbing'],
      wishTry: 'learn to ski',
      wishBut: 'nobody I know skis',
      pledgedAt: NOW.toISOString(),
    })
    // The draft is gone once it's saved.
    expect(loadDraft()).toBeNull()
  })

  it('skips the optional screens, and says so on the Firefly', async () => {
    const { user, router } = await resume('favourites')
    for (let screenNumber = 0; screenNumber < 11; screenNumber++) {
      await user.click(await screen.findByRole('button', { name: /Skip/ }))
    }
    expect(router.state.location.pathname).toBe('/app/start/firefly')
    expect(screen.getByText(/Skipped for now/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Add personality' })).toHaveAttribute(
      'href',
      '/app/start/approach?then=firefly',
    )
    // With no favourites, a pod-mate would see the first interests instead.
    const preview = within(screen.getByRole('list', { name: 'What a pod-mate would see' }))
    expect(preview.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Trivia',
      'Yoga',
      'Hiking',
    ])
  })

  it('takes up to 8 interests, 3 favourites and 5 things to try', async () => {
    const eight: Draft = {
      ...started,
      interests: ['trivia', 'yoga', 'hiking', 'pottery', 'drawing', 'writing', 'climbing'],
    }
    const { user, router } = await resume('interests', eight)
    await user.click(await screen.findByRole('button', { name: 'Board games' }))
    expect(screen.getByText(/picked, the most\. Tap one to swap it out\./)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open mics' })).toBeDisabled()
    expect(sentence()).toHaveTextContent('I’m into trivia, yoga, hiking and 5 more.')

    await act(async () => {
      await router.navigate('/app/start/favourites')
    })
    for (const name of ['Trivia', 'Yoga', 'Hiking'])
      await user.click(screen.getByRole('button', { name }))
    expect(screen.getByRole('button', { name: 'Pottery' })).toBeDisabled()

    await act(async () => {
      await router.navigate('/app/start/try')
    })
    const chips = screen.getAllByRole('button', { pressed: false })
    // What's new to the person comes first; what they're already into goes last.
    expect(chips[0]).toHaveTextContent('Startup meetups')
    for (const name of ['Startup meetups', 'Hackathons', 'Tech talks', 'Open mics', 'Yoga'])
      await user.click(screen.getByRole('button', { name }))
    expect(screen.getByRole('button', { name: 'Trivia' })).toBeDisabled()
  })

  it('remembers answers in progress on this device, and resumes where the person left off', async () => {
    const first = renderApp('/app/start/name', { signedIn: true })
    await first.user.type(await screen.findByLabelText('Your first name'), 'Sam')
    await first.user.click(screen.getByRole('button', { name: /Continue/ }))
    await first.user.click(screen.getByLabelText('I’m 18 or older'))
    expect(loadDraft()).toMatchObject({ step: 'pledge', draft: { firstName: 'Sam', adult: true } })
    first.unmount()

    // A reopened app finds the draft on the device and goes back to that step.
    const saved = loadDraft()
    const account = fakeAccount({ account: TEST_ACCOUNT })
    account.control.holdLoad = true
    const again = renderApp('/app', { account })
    if (saved) saveDraft(saved.draft, saved.step)
    await act(async () => {
      account.release()
      await Promise.resolve()
    })
    await waitFor(() => {
      expect(again.router.state.location.pathname).toBe('/app/start/pledge')
    })
    expect(screen.getByLabelText('I’m 18 or older')).toBeChecked()
  })

  it('sends a skipped-ahead step back to the first missing answer, and an unknown one to the start', async () => {
    const skipped = renderApp('/app/start/when', { signedIn: true })
    await waitFor(() => {
      expect(skipped.router.state.location.pathname).toBe('/app/start/name')
    })
    skipped.unmount()
    const unknown = renderApp('/app/start/payment', { signedIn: true })
    await waitFor(() => {
      expect(unknown.router.state.location.pathname).toBe('/app/start/name')
    })
    unknown.unmount()
    // Someone with a profile lands on their Firefly instead.
    const edit = renderApp('/app/start/payment', { profile: vancouverProfile() })
    expect(edit.router.state.location.pathname).toBe('/app/start/firefly')
  })

  it('goes back a step', async () => {
    const { user, router } = await resume('favourites')
    await user.click(await screen.findByRole('button', { name: /Skip/ }))
    expect(router.state.location.pathname).toBe('/app/start/approach')
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(router.state.location.pathname).toBe('/app/start/favourites')
  })

  it('says so, and keeps the answers, when saving fails; retrying works', async () => {
    const { user, router, account } = await resume('firefly')
    account.fail.saveProfile = true
    await user.click(await screen.findByRole('button', { name: /Show my first events/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('We couldn’t save your answers.')
    expect(router.state.location.pathname).toBe('/app/start/firefly')

    account.fail.saveProfile = false
    await user.click(screen.getByRole('button', { name: /Show my first events/ }))
    expect(router.state.location.pathname).toBe('/app/feed')
    expect(account.profiles.get(TEST_ACCOUNT.userId)?.interests).toEqual([
      'trivia',
      'yoga',
      'hiking',
    ])
  })

  it('clears the save error once an answer changes', async () => {
    const { user, account } = await resume('wish')
    account.fail.saveProfile = true
    await act(async () => {
      await Promise.resolve()
    })
    await user.type(await screen.findByLabelText('I’ve always wanted to…'), 'surf')
    await user.click(screen.getByRole('button', { name: /Continue/ }))
    await user.click(screen.getByRole('button', { name: /Show my first events/ }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    // Every answer in the finished story is a link back to it.
    await user.click(screen.getByRole('link', { name: 'surf' }))
    await user.type(screen.getByLabelText('…but'), 'never had time')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('lets someone change one answer from their Firefly, keeping when they took the pledge', async () => {
    const profile = vancouverProfile({ pledgedAt: '2026-01-01T00:00:00.000Z' })
    const { user, router, account } = renderApp('/app/start/firefly', { profile })
    expect(screen.getByRole('heading', { name: 'This is your kind of spark, Alex.' })).toBeVisible()

    await user.click(screen.getByRole('link', { name: 'Add social energy' }))
    expect(router.state.location.pathname).toBe('/app/start/saturday')
    await user.click(screen.getByLabelText('An active group adventure'))
    await user.click(screen.getByRole('button', { name: /Done/ }))
    expect(router.state.location.pathname).toBe('/app/start/firefly')
    expect(screen.getByText(/an active group adventure/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Save changes/ }))
    expect(router.state.location.pathname).toBe('/app/you')
    expect(account.profiles.get(TEST_ACCOUNT.userId)).toMatchObject({
      saturday: 'adventure',
      pledgedAt: '2026-01-01T00:00:00.000Z',
    })
    // Changing answers never leaves a draft behind.
    expect(loadDraft()).toBeNull()
  })

  it('offers a way out of the first screen when changing answers', () => {
    renderApp('/app/start/name', { profile: vancouverProfile() })
    expect(screen.getByLabelText('Your first name')).toHaveValue('Alex')
    expect(screen.getByRole('link', { name: 'Cancel' })).toHaveAttribute(
      'href',
      '/app/start/firefly',
    )
  })
})
