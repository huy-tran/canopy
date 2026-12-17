<script setup lang="ts">
// The GitHub window: review requests, PRs, repos, workflows and security, driven from the keyboard like gh-tui.
// A window of its own (see tools.ts in the main process), so it can sit beside the Claude sessions.
import { useEventListener } from '@vueuse/core'
import { comboOf, matchAction } from '#shared/actions'

const ui = useUiStore()
const prefs = usePrefsStore()
const G = useGithubStore()
const GW = useGhWorldStore()

const root = ref<HTMLElement | null>(null)

/** Showing: the main process says so as the window opens and hides. */
const open = computed(() => ui.gh)

function focusRoot() {
  nextTick(() => root.value?.focus())
}

/** The gh account that is active, read each time the window shows so `gh auth switch` is picked up. */
const account = ref('')
const accounts = ref<string[]>([])
const accountCount = computed(() => accounts.value.length)
function loadAccount() {
  // Optional: a main process from before accounts has no such call until the app restarts.
  api.gh.accounts?.().then((a) => {
    // Switched outside Canopy (`gh auth switch` in a terminal): what was read as the old account goes.
    const was = account.value
    account.value = a?.active || ''
    if (was && account.value && was !== account.value) G.switched()
    accounts.value = a?.list || []
  }).catch(() => {})
}

/** `gh auth switch` to another signed-in account, then read the current screen again as it. */
const switching = ref(false)
async function switchTo(login: string) {
  if (switching.value || login === account.value || !api.gh.switchAccount) return
  switching.value = true
  try {
    const r = await api.gh.switchAccount(login)
    if (!r.ok) {
      ui.toast({ title: 'Could not switch account', body: r.error || 'gh refused.' })
      return
    }
    ui.toast({ title: `Switched to ${login}`, body: 'gh now runs as this account.' })
    account.value = login
    loadAccount()
    G.switched()
  } finally {
    switching.value = false
  }
}
const accountItems = computed(() => [accounts.value.map(login => ({
  label: login,
  icon: login === account.value ? 'i-hugeicons-tick-02' : undefined,
  disabled: switching.value,
  onSelect: () => { switchTo(login) },
}))])

watch(open, (on) => {
  if (!on) return
  setTimeout(focusRoot, 60)
  loadAccount()
}, { immediate: true })

/**
 * Esc and Back: a dialog closes first, then a PR, run or repo goes back to its list, then the list
 * hands the keyboard back to the sidebar. Only the toggle (or the close button) closes the window.
 */
function back() {
  const top = ghLayers()[0]
  // A dialog with no Back key is busy (merging, sending): Esc waits for it rather than leaving the PR.
  if (top?.modal) return top.keys.ghBack?.run()
  G.back()
}

/** From the sidebar into the section. */
function enter() {
  G.pane = 'main'
}

/**
 * Keys are read on the whole page while the window is open, so they keep working wherever focus
 * ends up (after a dialog closes, say). Another dialog in front, such as a merge confirmation or
 * Settings, keeps its own keys.
 */
function onKey(e: KeyboardEvent) {
  // The window's own Esc handler and its focus trap's Tab mark those keys handled; other handled keys
  // belong to whatever took them.
  if (!ui.gh || (e.defaultPrevented && e.key !== 'Escape' && e.key !== 'Tab') || ui.confirm || ui.settings || ui.palette || ui.projectModal || ui.lightbox || ui.about || ui.updOpen) return
  const t = e.target as HTMLElement
  // Another dialog has the keyboard to itself: the Esc that just closed a merge confirmation
  // shouldn't go back a screen as well.
  const dialog = t.closest('[role="dialog"]')
  if ((dialog && !dialog.querySelector('[data-gh-root]') && !t.closest('[data-gh-root]'))) return
  const typing = !!t.closest('input:not([type=checkbox]), textarea, select, [contenteditable]')
  if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    if (typing) {
      t.blur()
      focusRoot()
    } else back()
    return
  }
  if (typing) return
  const combo = comboOf(e)
  if (!combo) return
  const id = matchAction(prefs.keys, combo, 'github')
  if (!id) return
  // Tab never moves the browser's focus around the window.
  if (id === 'ghNextTab' || id === 'ghPrevTab') e.preventDefault()
  // In the sidebar the arrows pick a section and Enter goes into it. Any other key goes into the
  // section too, so / still searches the repos straight from the sidebar.
  const inDialog = !!ghLayers()[0]?.modal
  if (G.pane === 'nav' && !inDialog) {
    if (id === 'ghDown' || id === 'ghUp') {
      e.preventDefault()
      return G.step(id === 'ghDown' ? 1 : -1)
    }
    if (id === 'ghOpen') {
      e.preventDefault()
      return enter()
    }
    if (id === 'ghBack') return e.preventDefault()
    if (id !== 'ghRefresh') G.pane = 'main'
  }
  for (const l of ghLayers()) {
    const k = l.keys[id]
    if (k) {
      e.preventDefault()
      k.run()
      return
    }
  }
  if (id === 'ghBack') {
    e.preventDefault()
    back()
  } else if (id === 'ghRefresh') {
    e.preventDefault()
    G.load(G.tab, true)
  }
}

useEventListener(window, 'keydown', onKey)

/** The keys the screen in front answers to, for the footer; in the sidebar, the ones to move about it. */
const hints = computed(() => {
  if (G.pane === 'nav' && !ghLayers()[0]?.modal) {
    return [
      { keys: '↑ ↓', hint: 'sections' },
      { keys: 'Enter →', hint: 'go in' },
    ]
  }
  const seen = new Set<string>()
  const out: { keys: string; hint: string }[] = []
  for (const l of ghLayers()) {
    for (const [id, k] of Object.entries(l.keys)) {
      if (!k?.hint || seen.has(k.hint)) continue
      seen.add(k.hint)
      out.push({ keys: prefs.kl(id), hint: k.hint })
    }
  }
  return out
})
</script>

<template>
  <!-- Esc goes back a step instead of closing; the toggle or the window's X hides it. -->
  <div
    ref="root"
    data-gh-root
    tabindex="-1"
    class="flex min-h-0 flex-1 flex-col bg-(--modal) text-(--tx) outline-none"
  >
    <div class="drag flex h-10 flex-none items-center gap-2 border-b border-(--ln) pl-3.5">
      <UIcon name="i-hugeicons-github" class="size-4 text-(--tx2)" />
      <span class="text-[13px] font-semibold">GitHub</span>
      <UDropdownMenu v-if="account && accountCount > 1" :items="accountItems" :content="{ align: 'start', sideOffset: 6 }">
        <UTooltip text="The active gh account. Click to switch (gh auth switch). Projects can pick another in their settings">
          <button class="no-drag mono flex cursor-pointer items-center gap-1 rounded-sm bg-(--hov) px-1.5 py-px text-[11px] text-(--tx2) hover:text-(--tx) disabled:opacity-60" :disabled="switching">
            <UIcon name="i-hugeicons-user" class="size-3" />{{ account }}
            <UIcon name="i-hugeicons-arrow-down-01" class="size-3" />
          </button>
        </UTooltip>
      </UDropdownMenu>
      <UTooltip v-else-if="account" text="The gh account Canopy reads GitHub as">
        <span class="no-drag mono flex items-center gap-1 rounded-sm bg-(--hov) px-1.5 py-px text-[11px] text-(--tx2)">
          <UIcon name="i-hugeicons-user" class="size-3" />{{ account }}
        </span>
      </UTooltip>
      <UTooltip v-if="GW.slow" :text="`Fewer than 500 GitHub API calls left this hour, so Canopy reads less until it resets`">
        <span class="no-drag rounded-sm bg-(--ambf)/15 px-1.5 py-px text-[11px] text-(--amb)">Rate limit low · slowing down until {{ new Date(GW.resetsAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }}</span>
      </UTooltip>
      <div class="flex-1" />
      <span class="mono text-[10.5px] text-(--fa)">{{ prefs.kl('github') }} to close</span>
      <ToolControls />
    </div>
    <GitHubScreens />
    <div class="mono flex h-7 flex-none items-center gap-3 overflow-hidden whitespace-nowrap border-t border-(--ln) px-3.5 text-[10.5px] text-(--fa)">
      <span v-for="h in hints" :key="h.hint"><span class="text-(--tx2)">{{ h.keys }}</span> {{ h.hint }}</span>
      <span v-if="G.pane === 'main'"><span class="text-(--tx2)">Esc</span> {{ G.pr || G.run || G.repo ? 'back' : 'sidebar' }}</span>
      <span><span class="text-(--tx2)">{{ prefs.kl('github') }}</span> close</span>
      <div class="flex-1" />
      <span class="cursor-pointer hover:text-(--tx2)" @click="ui.openSettings('keys')">change keys</span>
    </div>
  </div>
</template>
