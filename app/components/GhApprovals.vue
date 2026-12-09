<script setup lang="ts">
// Deployments held for the user's approval: runs waiting on a protected environment. Approve or reject
// each one here (after a confirmation), or open the run to see what it is about to deploy.
import type { DeployApproval } from '#shared/types'

const G = useGithubStore()
const R = useReviewsStore()
const ui = useUiStore()

const list = computed(() => R.approvals)
const key = (a: DeployApproval) => `${a.repo}#${a.runId}`

/** The run being approved or rejected, and the comment typed for it. */
const asking = ref<{ key: string; approve: boolean } | null>(null)
const comment = ref('')
const acting = ref('')

const envNames = (a: DeployApproval) => a.environments.map(e => e.name).join(', ')

function ask(a: DeployApproval, approve: boolean) {
  asking.value = { key: key(a), approve }
  comment.value = ''
}

async function send(a: DeployApproval) {
  const q = asking.value
  if (!q || q.key !== key(a) || acting.value) return
  acting.value = q.key
  const r = await api.gh.approveDeploy(a.repo, a.runId, a.environments.map(e => e.id), q.approve, comment.value.trim())
  acting.value = ''
  if (!r.ok) return ui.toast({ title: q.approve ? 'Could not approve' : 'Could not reject', body: r.error || 'GitHub refused.', error: true })
  asking.value = null
  ui.toast({ title: q.approve ? `Approved ${envNames(a)}` : `Rejected ${envNames(a)}`, body: `${repoShort(a.repo)} · ${a.title || a.workflow}` })
  // The held run moves on at once; read again rather than guess.
  await R.poll()
  G.load('runs', true)
}

const { sel, selected } = useGhList(() => list.value, a => G.openRun(a.repo, a.runId), () => ({
  ghApprove: { run: () => { const a = selected.value; if (a) ask(a, true) }, hint: 'approve' },
  ghBrowser: { run: () => { const a = selected.value; if (a) api.sys.openExternal(a.runUrl) }, hint: 'browser' },
  ghRefresh: { run: () => G.load('approvals', true), hint: 'refresh' },
}))
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <div class="flex h-10 flex-none items-center gap-2 border-b border-(--ln2) px-4">
      <span class="text-[13px] font-semibold">Deployments waiting for your approval</span>
      <span class="text-[12px] text-(--fa)">{{ list.length }}</span>
      <div class="flex-1" />
      <UButton size="xs" color="neutral" variant="ghost" icon="i-hugeicons-refresh" :loading="!!G.busy.approvals" title="Refresh" @click="G.load('approvals', true)" />
    </div>
    <div class="min-h-0 flex-1 overflow-auto">
      <div v-if="!list.length" class="grid h-32 place-items-center text-[12px] text-(--fa)">No deployments are waiting for you.</div>
      <div
        v-for="(a, i) in list"
        :key="key(a)"
        class="flex flex-col gap-2 border-b border-(--ln2) px-4 py-2.5"
        :class="i === sel && 'bg-(--hov) shadow-[inset_2px_0_0_var(--lnk)]'"
        :data-gh-sel="i === sel"
        @click="sel = i"
      >
        <div class="flex items-center gap-3">
          <UIcon name="i-hugeicons-rocket-02" class="size-4 flex-none text-(--amb)" />
          <button class="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 text-left" @click="G.openRun(a.repo, a.runId)">
            <span class="ellipsis text-[13px] text-(--tx)"><span class="font-medium">{{ a.workflow }}</span><span v-if="a.title && a.title !== a.workflow" class="text-(--mu)"> · {{ a.title }}</span></span>
            <span class="ellipsis text-[11.5px] text-(--mu)"><span class="mono">{{ repoShort(a.repo) }}</span> · <span class="mono">{{ a.branch }}</span> · waiting {{ ago(ui.now - a.createdAt) }}</span>
          </button>
          <span class="mono flex-none rounded-sm bg-(--ambf)/15 px-1.5 text-[10.5px] font-semibold text-(--amb)">{{ envNames(a) }}</span>
          <template v-if="asking?.key !== key(a)">
            <UButton size="xs" color="neutral" variant="soft" label="Reject" @click.stop="ask(a, false)" />
            <UButton size="xs" color="primary" icon="i-hugeicons-checkmark-circle-02" label="Approve" @click.stop="ask(a, true)" />
          </template>
        </div>
        <div v-if="asking?.key === key(a)" class="flex items-center gap-2 pl-7" @click.stop>
          <span class="flex-none text-[12px] text-(--tx2)">{{ asking.approve ? 'Deploy to' : 'Reject' }} <b>{{ envNames(a) }}</b>?</span>
          <input
            v-model="comment"
            class="h-[26px] min-w-0 flex-1 rounded-md border border-(--ln) bg-(--inp) px-2 text-[12px] text-(--tx)"
            placeholder="Comment (optional)"
            autofocus
            @keydown.enter.stop="send(a)"
            @keydown.esc.stop="asking = null"
          >
          <UButton size="xs" color="neutral" variant="ghost" label="Cancel" :disabled="!!acting" @click="asking = null" />
          <UButton size="xs" :color="asking.approve ? 'primary' : 'error'" :label="asking.approve ? 'Approve deployment' : 'Reject'" :loading="acting === key(a)" @click="send(a)" />
        </div>
      </div>
    </div>
  </div>
</template>
