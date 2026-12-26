import { useSyncExternalStore } from 'react';
import { readPlan, samplePlan, type Plan } from './plan';

/**
 * Keeps the plan safe. It is always saved in this browser. When the page runs as a private
 * Claude page it is also saved to the viewer's own private storage, so it follows them between devices.
 */
interface Snap { exists: boolean; data(): Record<string, unknown> | undefined; metadata: { fromCache: boolean; hasPendingWrites: boolean } }
interface DocRef {
  set(data: Record<string, unknown>): Promise<void>;
  onSnapshot(next: (s: Snap) => void, error?: (e: unknown) => void): () => void;
}
export interface Turn { role: 'user' | 'assistant'; content: string }
interface Capabilities {
  db: { doc(path: string): DocRef };
  user: { id(): Promise<string | null> };
  sample(input: string | Turn[], options?: {
    onText?: (u: { text: string }) => void; signal?: AbortSignal; modelTier?: 'default' | 'complex'; cache?: boolean;
  }): Promise<{ text: string; truncated: boolean }>;
  downloads: { save(file: { filename: string; data: string }): Promise<unknown> };
}
declare global {
  interface Window { claude?: { use<K extends keyof Capabilities>(name: K): Promise<Capabilities[K] | null> } }
}

export type Status = 'loading' | 'device' | 'saving' | 'synced';
interface State { plan: Plan; status: Status; canUndo: boolean }

const KEY = 'money-plan';
/** savedAt: last edit here. base: the last version seen in private storage (0 = never seen). */
let savedAt = 0;
let base = 0;
let undo: Plan[] = [];
let lastEdit = 0;
let ref: DocRef | null = null;
let timer = 0;
let writing = false;
const listeners = new Set<() => void>();

function readLocal(): Plan {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    const plan = readPlan(raw?.plan);
    if (plan) {
      savedAt = Number(raw.savedAt) || 0;
      base = Number(raw.base) || 0;
      return plan;
    }
  } catch { /* storage unavailable or damaged: start from the example */ }
  return samplePlan();
}

let state: State = { plan: readLocal(), status: window.claude ? 'loading' : 'device', canUndo: false };

function set(next: Partial<State>) {
  state = { ...state, ...next, canUndo: undo.length > 0 };
  listeners.forEach((l) => l());
}
function writeLocal() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ plan: state.plan, savedAt, base }));
  } catch { /* private browsing: private storage still works if present */ }
}

async function push() {
  if (!ref || writing) return;
  writing = true;
  const at = savedAt;
  try {
    await ref.set({ plan: JSON.parse(JSON.stringify(state.plan)), savedAt: at });
    base = at;
    writeLocal();
    if (savedAt === at) set({ status: 'synced' });
  } catch {
    set({ status: 'device' });
  }
  writing = false;
  if (savedAt !== at) schedule();
}
function schedule() {
  if (!ref) return;
  set({ status: 'saving' });
  clearTimeout(timer);
  timer = window.setTimeout(push, 800);
}

function commit(plan: Plan) {
  savedAt = Math.max(Date.now(), savedAt + 1);
  set({ plan });
  writeLocal();
  schedule();
}

export function edit(change: (draft: Plan) => void) {
  if (state.status === 'loading') return;
  const now = Date.now();
  if (now - lastEdit > 1000) undo = [...undo.slice(-49), state.plan];
  lastEdit = now;
  const draft = structuredClone(state.plan);
  change(draft);
  commit(draft);
}
/** Told when a whole new plan is loaded, so answers about the old one can be dropped. */
let replaced = () => {};
export const onReplace = (fn: () => void) => { replaced = fn; };
export function replacePlan(plan: Plan) {
  replaced();
  undo = [...undo.slice(-49), state.plan];
  lastEdit = 0;
  commit(plan);
}
export function undoEdit() {
  const prev = undo.at(-1);
  if (!prev) return;
  undo = undo.slice(0, -1);
  lastEdit = 0;
  commit({ ...prev, analysis: state.plan.analysis.text ? state.plan.analysis : prev.analysis });
}
/** Keeps an AI answer with the plan. Not an edit, so Undo skips over it. */
export function saveAnalysis(text: string) {
  if (state.status === 'loading') return;
  commit({ ...state.plan, analysis: { date: new Date().toISOString(), text } });
}
export const getPlan = () => state.plan;

function received(snap: Snap) {
  if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
  const body = snap.exists ? snap.data() : undefined;
  const remote = readPlan(body?.plan);
  const at = Number(body?.savedAt) || 0;
  if (remote && at !== savedAt && (base === 0 || at > savedAt)) {
    // Newer figures from another device. Anything typed here stays reachable through Undo.
    if (savedAt > 0) undo = [...undo.slice(-49), state.plan];
    clearTimeout(timer);
    savedAt = at;
    base = at;
    set({ plan: remote, status: 'synced' });
    writeLocal();
  } else if (remote && at === savedAt) {
    base = at;
    if (!writing) set({ status: 'synced' });
  } else if (savedAt > 0) {
    schedule();
  } else {
    set({ status: 'synced' });
  }
}

async function connect() {
  const giveUp = window.setTimeout(() => state.status === 'loading' && set({ status: 'device' }), 10000);
  const fail = () => {
    clearTimeout(giveUp);
    ref = null;
    set({ status: 'device' });
  };
  try {
    const [db, user] = await Promise.all([window.claude!.use('db'), window.claude!.use('user')]);
    const id = await user?.id();
    if (!db || !id) return fail();
    const doc = db.doc(`data/users/${id}/plan`);
    doc.onSnapshot((s) => {
      if (!s.metadata.fromCache) {
        clearTimeout(giveUp);
        ref = doc;
      }
      received(s);
    }, fail);
  } catch {
    fail();
  }
}
if (window.claude) void connect();

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useStore = () => useSyncExternalStore(subscribe, () => state);

export async function saveBackup(): Promise<boolean> {
  const filename = 'money-plan-backup.json';
  const data = JSON.stringify(state.plan, null, 2);
  if (window.claude) {
    const downloads = await window.claude.use('downloads');
    if (!downloads) return false;
    try {
      await downloads.save({ filename, data });
      return true;
    } catch {
      return false;
    }
  }
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
  return true;
}
