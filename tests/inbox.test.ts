import { describe, expect, it } from 'vitest'
import { inboxAct, notificationUrl } from '../electron/services/github'

describe('notificationUrl: the github.com page a notification is about', () => {
  const api = 'https://api.github.com/repos/acme/web'

  it('links a pull request, issue or commit to itself', () => {
    expect(notificationUrl('acme/web', 'PullRequest', `${api}/pulls/12`)).toBe('https://github.com/acme/web/pull/12')
    expect(notificationUrl('acme/web', 'Issue', `${api}/issues/7`)).toBe('https://github.com/acme/web/issues/7')
    expect(notificationUrl('acme/web', 'Commit', `${api}/commits/0a1b2c3`)).toBe('https://github.com/acme/web/commit/0a1b2c3')
  })

  it('sends the kinds with no link of their own to the repo page for them', () => {
    expect(notificationUrl('acme/web', 'Release', `${api}/releases/991`)).toBe('https://github.com/acme/web/releases')
    expect(notificationUrl('acme/web', 'Discussion', null)).toBe('https://github.com/acme/web/discussions')
    expect(notificationUrl('acme/web', 'CheckSuite', null)).toBe('https://github.com/acme/web/actions')
    expect(notificationUrl('acme/web', 'RepositoryVulnerabilityAlert', undefined)).toBe('https://github.com/acme/web/security/dependabot')
  })

  it('falls back to the repo for a kind it does not know', () => {
    expect(notificationUrl('acme/web', 'SomethingNew', null)).toBe('https://github.com/acme/web')
  })
})

describe('inboxAct', () => {
  it('refuses a thread id that is not a number before calling gh', async () => {
    expect((await inboxAct('12/../../user', 'done')).ok).toBe(false)
    expect((await inboxAct('--method', 'read')).ok).toBe(false)
  })
})
