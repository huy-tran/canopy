<script setup lang="ts">
// GitHub's notifications inbox for the active gh account: the unread threads, or the read ones too.
// A pull request opens here; anything else opens on github.com. Each can be marked read or done, or unsubscribed from.
import { useIntervalFn } from '@vueuse/core'
import type { GhNotification } from '#shared/types'

const G = useGithubStore()
const GW = useGhWorldStore()
const ui = useUiStore()

const list = computed(() => (G.inbox || []).filter(n => G.inboxAll || n.unread))

const TYPE: Record<string, { icon: string; label: string }> = {
  PullRequest: { icon: 'i-hugeicons-git-pull-request', label: 'Pull request' },
  Issue: { icon: 'i-hugeicons-record', label: 'Issue' },
  Release: { icon: 'i-hugeicons-tag-01', label: 'Release' },
  Discussion: { icon: 'i-hugeicons-bubble-chat', label: 'Discussion' },
  Commit: { icon: 'i-hugeicons-git-commit', label: 'Commit' },
  CheckSuite: { icon: 'i-hugeicons-workflow-square-10', label: 'Workflow run' },
  WorkflowRun: { icon: 'i-hugeicons-workflow-square-10', label: 'Workflow run' },
  RepositoryVulnerabilityAlert: { icon: 'i-hugeicons-shield-01', label: 'Security alert' },
  RepositoryDependabotAlertsThread: { icon: 'i-hugeicons-shield-01', label: 'Security alert' },
}
const typeOf = (n: GhNotification) => TYPE[n.type] || { icon: 'i-hugeicons-notification-01', label: n.type || 'Notification' }

const REASON: Record<string, string> = {
  review_requested: 'Review requested', mention: 'Mentioned', team_mention: 'Team mentioned', assign: 'Assigned', author: 'Yours',
  comment: 'You commented', subscribed: 'Subscribed', manual: 'Subscribed', state_change: 'You changed its state', ci_activity: 'Workflow run',
  security_alert: 'Security alert', invitation: 'Invitation', approval_requested: 'Approval requested',
}
const reasonOf = (n: GhNotification) => REASON[n.reason] || n.reason.replace(/_/g, ' ')
/** The reasons that ask something of the user, shown in amber. */
const ASKS = new Set(['review_requested', 'mention', 'team_mention', 'assign', 'approval_requested', 'security_alert'])

const isPull = (n: GhNotification) => /\/pull\/\d+$/.test(n.url)

async function act(n: GhNotification | undefined, what: 'read' | 'done' | 'unsubscribe') {
  if (!n || (what === 'read' && !n.unread)) return
  const error = await G.inboxAct(n, what)
  if (error) ui.toast({ title: what === 'read' ? 'Could not mark it read' : what === 'done' ? 'Could not mark it done' : 'Could not unsubscribe', body: error, error: true })
  else if (what === 'unsubscribe') ui.toast({ title: 'Unsubscribed', body: `${repoShort(n.repo)} · ${n.title}` })
}

/** A pull request opens in the window; the rest have no screen here and open on github.com. Either way it is read. */
function open(n: GhNotification) {
  if (isPull(n)) G.openPull(n.url)
  else api.sys.openExternal(n.url)
  act(n, 'read')
}

/** Marking everything read can't be taken back, so it asks first. */
const askAll = ref(false)
const marking = ref(false)
async function readAll() {
  if (marking.value) return
  marking.value = true
  const error = await G.inboxReadAll()
  marking.value = false
  askAll.value = false
  if (error) ui.toast({ title: 'Could not mark everything read', body: error, error: true })
}

const { sel, selected } = useGhList(() => list.value, open, () => ({
  ghInboxDone: { run: () => act(selected.value, 'done'), hint: 'done' },
  ghInboxRead: { run: () => act(selected.value, 'read'), hint: 'read' },
  ghInboxMute: { run: () => act(selected.value, 'unsubscribe'), hint: 'unsubscribe' },
  ghInboxAll: { run: () => G.toggleInboxAll(), hint: G.inboxAll ? 'unread only' : 'show read' },
  ghBrowser: { run: () => { const n = selected.value; if (n) api.sys.openExternal(n.url) }, hint: 'browser' },
  ghRefresh: { run: () => G.load('inbox', true), hint: 'refresh' },
}))

// GitHub asks for no more than one read a minute. Skipped while the window is hidden or the API allowance is low.
useIntervalFn(() => {
  if (ui.gh && !GW.slow && !G.pr) G.load('inbox', true)
}, 60_000)
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <div class="flex h-10 flex-none items-center gap-2 border-b border-(--ln2) px-4">
      <span class="text-[13px] font-semibold">Inbox</span>
      <span v-if="G.inbox" class="text-[12px] text-(--fa)">{{ G.unreadLabel || 0 }} unread</span>
      <div class="flex-1" />
      <template v-if="askAll">
        <span class="text-[12px] text-(--tx2)">Mark all {{ G.unreadLabel }} read?</span>
        <UButton size="xs" color="neutral" variant="ghost" label="Cancel" :disabled="marking" @click="askAll = false" />
        <UButton size="xs" color="primary" label="Mark all read" :loading="marking" @click="readAll" />
      </template>
      <template v-else>
        <UButton size="xs" color="neutral" variant="ghost" :label="G.inboxAll ? 'Unread only' : 'Show read'" @click="G.toggleInboxAll()" />
        <UButton v-if="G.unread" size="xs" color="neutral" variant="ghost" icon="i-hugeicons-tick-double-02" label="Mark all read" @click="askAll = true" />
      </template>
      <UButton size="xs" color="neutral" variant="ghost" icon="i-hugeicons-refresh" :loading="!!G.busy.inbox" title="Refresh" @click="G.load('inbox', true)" />
    </div>
    <div v-if="G.errors.inbox" class="border-b border-(--ln2) px-4 py-2 text-[12px] text-(--red)">{{ G.errors.inbox }}</div>
    <div class="min-h-0 flex-1 overflow-auto">
      <div v-if="!G.inbox" class="grid h-32 place-items-center text-[12px] text-(--fa)">{{ G.errors.inbox ? 'The inbox could not be read.' : 'Reading GitHub…' }}</div>
      <div v-else-if="!list.length" class="grid h-32 place-items-center text-[12px] text-(--fa)">{{ G.inboxAll ? 'Your inbox is empty.' : 'Nothing unread.' }}</div>
      <div
        v-for="(n, i) in list"
        :key="n.id"
        class="group flex w-full cursor-pointer items-center gap-3 border-b border-(--ln2) px-4 py-2.5 hover:bg-(--hov)"
        :class="i === sel && 'bg-(--hov) shadow-[inset_2px_0_0_var(--lnk)]'"
        :data-gh-sel="i === sel"
        @click="sel = i; open(n)"
      >
        <span class="h-2 w-2 flex-none rounded-full" :class="n.unread ? 'bg-(--lnk)' : 'bg-transparent'" :title="n.unread ? 'Unread' : 'Read'" />
        <UIcon :name="typeOf(n).icon" class="size-4 flex-none text-(--mu)" :title="typeOf(n).label" />
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <span class="ellipsis text-[13px]" :class="n.unread ? 'font-medium text-(--tx)' : 'text-(--tx2)'">{{ n.title }}</span>
          <span class="ellipsis text-[11.5px] text-(--mu)">
            <span class="mono">{{ n.repo }}</span> · {{ typeOf(n).label }} · {{ ago(ui.now - n.updatedAt) }} ago
          </span>
        </div>
        <span
          class="mono flex-none rounded-sm px-1.5 text-[10.5px] font-semibold"
          :class="ASKS.has(n.reason) ? 'bg-(--ambf)/15 text-(--amb)' : 'bg-(--chip) text-(--tx2)'"
        >{{ reasonOf(n) }}</span>
        <div class="flex flex-none items-center opacity-0 group-hover:opacity-100" :class="i === sel && 'opacity-100'">
          <UButton v-if="n.unread" size="xs" color="neutral" variant="ghost" icon="i-hugeicons-mail-open-01" title="Mark read" @click.stop="act(n, 'read')" />
          <UButton size="xs" color="neutral" variant="ghost" icon="i-hugeicons-tick-02" title="Done: take it out of the inbox" @click.stop="act(n, 'done')" />
          <UButton size="xs" color="neutral" variant="ghost" icon="i-hugeicons-notification-off-01" title="Unsubscribe from this thread" @click.stop="act(n, 'unsubscribe')" />
        </div>
      </div>
    </div>
  </div>
</template>
