import { AWS_CALLS, type AwsApi, type CanopyApi } from '#shared/bridge'
import type { AwsCtx } from '#shared/aws'

const noop = () => () => {}
const none = async () => null as any

/** Stand-in used when the renderer is opened in a plain browser (no Electron preload). */
const browserFallback: CanopyApi = {
  state: { load: none, save: none },
  pty: { spawn: async () => ({ pid: 0 }), shell: async () => ({ pid: 0 }), ssh: async () => ({ pid: 0 }), write: () => {}, resize: () => {}, kill: none, buffer: async () => '', onData: noop, onExit: noop },
  session: { onHook: noop, onUsage: noop },
  agent: { onCall: noop, reply: async () => {} },
  git: {
    info: async () => ({ exists: false, isRepo: false, branch: '', stack: '' }),
    status: async () => ({ isRepo: false, branch: '', changes: [] }),
    files: async () => [], diff: async () => '', read: async () => '',
    readEdit: async () => ({ ok: false, error: 'Needs the desktop app.' }), writeEdit: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    worktreeAdd: async () => { throw new Error('Worktrees need the desktop app.') },
    merge: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    stage: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    unstage: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    commit: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    sync: async () => ({ branch: '', upstream: '', ahead: 0, behind: 0, remote: '' }),
    push: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    onAsk: noop, answer: async () => {},
    prUrl: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    draftMessage: async () => ({ ok: false, text: '', error: 'Needs the desktop app.' }),
  },
  summary: { activity: async () => ({ sessions: [], commits: [] }) },
  claude: { run: async () => ({ ok: false, text: '', error: 'Needs the desktop app.' }) },
  svc: { start: none, stop: none, detect: async () => [], serve: async () => [], site: async () => '', onPort: noop, onData: noop, onStatus: noop },
  history: async () => [],
  usage: none,
  gh: {
    reviews: async () => ({ ok: false, prs: [], error: 'Needs the desktop app.', problem: 'other' }),
    world: async () => ({ repos: [], pulls: [], runs: [], at: Date.now(), error: 'Needs the desktop app.', problem: 'other' }),
    approvals: async () => ({ ok: false, approvals: [], error: 'Needs the desktop app.', problem: 'other' }),
    approveDeploy: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    runs: async () => [],
    cachedWorld: none,
    rateLimit: none,
    search: async () => ({ ok: false, pulls: [], error: 'Needs the desktop app.' }),
    pull: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    pullDiff: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    review: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    merge: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    createPull: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    run: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    runLog: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    rerun: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    cancel: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    alerts: async () => [],
    repos: async () => ({ ok: false, repos: [], error: 'Needs the desktop app.' }),
    dispatchables: async () => ({ ok: false, workflows: [], error: 'Needs the desktop app.' }),
    branches: async () => [],
    runWorkflow: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    accounts: async () => ({ list: [], active: '' }),
    switchAccount: async () => ({ ok: false, error: 'Needs the desktop app.' }),
  },
  aws: {
    ...Object.fromEntries(AWS_CALLS.map(c => [c, async () => ({ ok: false, error: 'Needs the desktop app.', problem: 'other' })])),
    lockState: async () => ({ unlocked: false, enrolled: false, until: 0, dryRun: false, dryRunFrom: null }),
    profiles: async () => [],
    state: async () => ({ lastProfile: '', lastRegions: {}, bookmarks: {} }),
    cachedWorld: none,
    world: async (ctx: AwsCtx) => ({ profile: ctx.profile, region: ctx.region, instances: [], envs: [], at: Date.now(), error: 'Needs the desktop app.', problem: 'other' }),
    search: async () => ({ items: [], failed: [] }),
    s3PickUpload: async () => [],
    onTail: noop,
  } as unknown as AwsApi,
  ssh: { importConfig: async () => [], pickKey: none, setPassword: none, hasPassword: async () => false, importTabby: async () => ({ status: 'error', error: 'Needs the desktop app.' }), importPutty: async () => ({ status: 'error', error: 'Needs the desktop app.' }), importFile: async () => ({ status: 'error', error: 'Needs the desktop app.' }) },
  sys: {
    openExternal: async (u) => { window.open(u, '_blank') }, showInFolder: none, openEditor: async () => ({ ok: false, error: 'Needs the desktop app.' }),
    pickFolder: none, fonts: async () => [], shells: async () => [], info: async () => ({ version: '0.0.0', electron: '-', chromium: '-', node: '-', claudeVersion: '-', claudePath: '-', os: '-' }),
    metrics: none,
    saveImage: async (_s, n) => n, copyImage: none, saveImageAs: none, capturePreview: async () => new Uint8Array(), onPreviewRequest: noop, notify: none, onNotifyClick: noop, onNotifyAction: noop,
  },
  win: { minimize: none, toggleMaximize: none, close: none, isMaximized: async () => false, onMaximized: noop, summonKey: async () => true },
  app: { quit: none },
  tool: { toggle: none, open: none, hide: none, reset: none, state: none, onState: noop, ready: async () => [], onCmd: noop, toMain: none, onMainCmd: noop },
  sync: { push: () => {}, request: () => {}, onPush: noop, onRequest: noop },
  upd: { check: none, download: none, install: none, state: none, onStatus: noop },
}

export const api: CanopyApi = (typeof window !== 'undefined' && (window as any).canopy) || browserFallback

export const isDesktop = typeof window !== 'undefined' && !!(window as any).canopy
