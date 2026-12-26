import type { Plan } from '../lib/plan';
import type { RetireRun } from '../lib/retire';
import type { Summary } from '../lib/summary';

export interface PageProps { plan: Plan; sum: Summary; run: RetireRun }
