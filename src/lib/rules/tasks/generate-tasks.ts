export interface TaskDraft { dedupeKey: string; kind: string; title: string; detail?: string; severity: 'red' | 'yellow' | 'info'; dueOn?: string; ruleId?: string }

interface TaskSnapshot {
  separatorId: string
  dueDate: string
  kind: 'inspection' | 'canister'
  overdue: boolean
}

export function generateTasks(items: TaskSnapshot[]): TaskDraft[] {
  return items.map((item) => ({
    dedupeKey: `${item.kind}_due:${item.separatorId}:${item.dueDate}`,
    kind: `${item.kind}_due`,
    title: item.kind === 'inspection' ? 'Separator inspection due' : 'Canister replacement due',
    detail: `Due ${item.dueDate}`,
    severity: item.overdue ? 'red' : 'yellow',
    dueOn: item.dueDate,
    ruleId: item.kind === 'inspection' ? 'status-inspection-overdue' : 'status-canister-overdue'
  }))
}
