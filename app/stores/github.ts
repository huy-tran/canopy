import { defineStore } from 'pinia'
import type { GhAlert, GhNotification, GhPull, GhRepoInfo, GhRun } from '#shared/types'

export type GhTab = 'inbox' | 'reviews' | 'approvals' | 'mine' | 'repos' | 'runs' | 'security'
/** The sections in the order the sidebar lists them. */
export const GH_TABS: GhTab[] = ['inbox', 'reviews', 'approvals', 'mine', 'repos', 'runs', 'security']

/**
 * The GitHub view's screens: which one is open (a list, a repo, a PR or a run) and the lists they
 * show, all read with the gh CLI. Workflows and Security cover GitHub HQ's repos: the Canopy
 * projects' repos and the user's most active. Repos lists every repo the user can reach, hidden ones
 * included so they can be shown again. Hidden repos stay out of the user's own PRs and the alerts,
 * but never out of review requests: someone asking for a review always gets through.
 * The inbox, review requests and the user's own PRs are the active gh account's only.
 */
export const useGithubStore = defineStore('github', () => {
  const GW = useGhWorldStore()
  const R = useReviewsStore()
  const ui = useUiStore()

  const tab = ref<GhTab>('reviews')
  /** Where the keyboard is: the sidebar (arrows pick a section) or the section's content. */
  const pane = ref<'nav' | 'main'>('nav')
  /** A repo opened from the Repos list; a PR or run opened from a list or a repo, shown in place of it. */
  const repo = ref<string | null>(null)
  const pr = ref<string | null>(null)
  const run = ref<{ repo: string; id: number } | null>(null)

  /** The notifications inbox as last read, and whether read threads are shown beside the unread ones. */
  const inbox = ref<GhNotification[] | null>(null)
  const inboxAll = ref(false)
  /** GitHub has more threads than the page that was read, so the unread count is a floor. */
  const inboxMore = ref(false)
  const unread = computed(() => inbox.value?.filter(n => n.unread).length ?? 0)
  const unreadLabel = computed(() => (unread.value ? `${unread.value}${inboxMore.value ? '+' : ''}` : ''))
  const reviews = ref<GhPull[] | null>(null)
  const mineAll = ref<GhPull[] | null>(null)
  const mine = computed(() => mineAll.value?.filter(p => !GW.isHidden(p.repo)) ?? null)
  const repoList = ref<GhRepoInfo[] | null>(null)
  /** The Workflows screen's runs: the same read as GitHub HQ's, so they aren't fetched twice. */
  const runs = computed<GhRun[] | null>(() => GW.world?.runs ?? null)
  const alertsAll = ref<GhAlert[] | null>(null)
  const alerts = computed(() => alertsAll.value?.filter(a => !GW.isHidden(a.repo)) ?? null)
  const busy = ref<Partial<Record<GhTab, boolean>>>({})
  const errors = ref<Partial<Record<GhTab, string>>>({})
  /** The repo a workflow is being started in, while the Run workflow dialog is open. */
  const dispatch = ref<string | null>(null)

  function go(t: GhTab) {
    tab.value = t
    repo.value = null
    pr.value = null
    run.value = null
    load(t)
  }

  // Opening something puts the keyboard in the content, where it is.
  function openRepo(name: string) {
    repo.value = name
    pr.value = null
    run.value = null
    pane.value = 'main'
  }

  function openPull(url: string) {
    pr.value = url
    run.value = null
    pane.value = 'main'
  }

  function openRun(repoName: string, id: number) {
    run.value = { repo: repoName, id }
    pr.value = null
    pane.value = 'main'
  }

  /**
   * One step back: from a PR or run to the repo or list it was opened from, from a repo to the list,
   * and from a list out to the sidebar. Never further: only the toggle closes the window.
   */
  function back() {
    if (pr.value || run.value) {
      pr.value = null
      run.value = null
    } else if (repo.value) repo.value = null
    else pane.value = 'nav'
  }

  /** In the sidebar: the next or previous section, shown straight away. */
  function step(d: number) {
    const i = GH_TABS.indexOf(tab.value)
    const next = GH_TABS[Math.min(GH_TABS.length - 1, Math.max(0, i + d))]
    if (next && next !== tab.value) go(next)
  }

  /** The repos Workflows and Security cover, read first if GitHub HQ hasn't been. */
  async function hqRepos() {
    if (!GW.world) await GW.read(true)
    return GW.world?.repos || []
  }

  /** Reads a tab's list; a list already read shows straight away while it refreshes. */
  async function load(t: GhTab, force = false) {
    if (busy.value[t]) return
    const have = { inbox: inbox.value, reviews: reviews.value, approvals: null, mine: mine.value, repos: repoList.value, runs: runs.value, security: alerts.value }[t]
    if (have && !force && t !== 'reviews' && t !== 'inbox') return
    busy.value = { ...busy.value, [t]: true }
    try {
      if (t === 'inbox') {
        const all = inboxAll.value
        const r = await api.gh.inbox(all)
        errors.value = { ...errors.value, inbox: r.ok ? '' : r.error }
        // A read that the unread/all switch overtook is dropped; the switch reads again.
        if (r.ok && all === inboxAll.value) {
          inbox.value = r.items
          inboxMore.value = !!r.more
        }
      } else if (t === 'approvals') {
        // Held deployments are read with the review requests, which also keep the badge in step.
        await R.poll()
      } else if (t === 'reviews' || t === 'mine') {
        const r = await api.gh.search(t === 'reviews' ? 'review-requested:@me' : 'author:@me')
        errors.value = { ...errors.value, [t]: r.ok ? '' : r.error }
        if (r.ok) {
          if (t === 'reviews') reviews.value = r.pulls
          else mineAll.value = r.pulls
        }
        // Keep the badge on the GitHub button in step.
        if (t === 'reviews') R.poll()
      } else if (t === 'repos') {
        const r = await api.gh.repos()
        errors.value = { ...errors.value, repos: r.ok ? '' : r.error }
        if (r.ok) repoList.value = r.repos
      } else if (t === 'runs') {
        // Shared with GitHub HQ: a refresh is a full read; otherwise whatever was read last is shown.
        if (force || !GW.world) await GW.read(true)
        errors.value = { ...errors.value, runs: GW.world?.error || '' }
      } else if (t === 'security') {
        const list = (await hqRepos()).filter(r => r.alerts?.total)
        alertsAll.value = await api.gh.alerts(list.map(r => r.name))
        errors.value = { ...errors.value, security: GW.world?.error || '' }
      }
    } finally {
      busy.value = { ...busy.value, [t]: false }
    }
  }

  /** Hides a repo from GitHub HQ and these screens, or shows it again, saying which. */
  function toggleHidden(name: string) {
    GW.toggleHidden(name)
    ui.toast(GW.isHidden(name)
      ? { title: `Hid ${name}`, body: 'Its pull requests, runs and alerts won’t be read. Review requests from it still come through.' }
      : { title: `Showing ${name} again`, body: 'It’s back in GitHub HQ and the GitHub window.' })
  }

  /** Shows the read threads too, or only the unread ones again. */
  async function toggleInboxAll() {
    inboxAll.value = !inboxAll.value
    // A read already under way was for the other setting: wait for it, then read for this one.
    while (busy.value.inbox) await new Promise(r => setTimeout(r, 50))
    await load('inbox', true)
  }

  /**
   * Marks a thread read or done, or unsubscribes from it. The list changes straight away; if GitHub
   * refuses, it is read again and the reason returned.
   */
  async function inboxAct(n: GhNotification, act: 'read' | 'done' | 'unsubscribe'): Promise<string | null> {
    if (!inbox.value) return null
    inbox.value = act === 'read' ? inbox.value.map(x => (x.id === n.id ? { ...x, unread: false } : x)) : inbox.value.filter(x => x.id !== n.id)
    const r = await api.gh.inboxAct(n.id, act)
    if (r.ok) return null
    load('inbox', true)
    return r.error || 'GitHub refused.'
  }

  async function inboxReadAll(): Promise<string | null> {
    const r = await api.gh.inboxReadAll()
    if (!r.ok) return r.error || 'GitHub refused.'
    inbox.value = inbox.value?.map(x => ({ ...x, unread: false })) ?? null
    return null
  }

  /** gh's active account changed: everything read as the old one goes, and the open section is read again. */
  function switched() {
    inbox.value = null
    reviews.value = null
    mineAll.value = null
    repoList.value = null
    alertsAll.value = null
    repo.value = null
    pr.value = null
    run.value = null
    load(tab.value, true)
    if (tab.value !== 'inbox') load('inbox')
  }

  /** After approving, merging and the like: the lists that may have changed. */
  function changed() {
    load('reviews', true)
    if (mine.value) load('mine', true)
  }

  return { tab, pane, repo, pr, run, inbox, inboxAll, unread, unreadLabel, toggleInboxAll, inboxAct, inboxReadAll, switched, reviews, mine, repoList, runs, alerts, busy, errors, dispatch, go, step, openRepo, openPull, openRun, back, load, changed, toggleHidden }
})
