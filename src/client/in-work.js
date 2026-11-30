/**
 * Selection logic for the in-work card: which Sessions are shown, in what
 * order, and whether a re-render is needed.
 *
 * Everything here is pure so it can be tested without React, a Host, or a
 * rendered sidebar.
 */

/** Reasons in the order the card shows them; the first matching reason wins. */
export const REASONS = ['awaiting', 'running', 'unread']

/**
 * Name the reason a Session belongs in the card.
 * @param status - one Session's status facts, or undefined when none is known.
 * @returns the reason, or undefined when the Session is not in work.
 */
export function reasonOf(status) {
  if (status === undefined || status === null) return undefined
  if (status.pendingInteraction !== undefined) return 'awaiting'
  if (status.running === true) return 'running'
  if (status.completionUnread === true) return 'unread'
  return undefined
}

/**
 * Whether a list row may appear in the card at all: a blank Session has no
 * conversation yet, and a subagent runs behind the Session that started it.
 * @param summary - the row's SessionSummary, when the snapshot has one.
 * @returns true when the row is a real top-level Session.
 */
function eligible(summary) {
  if (summary === undefined || summary === null) return false
  if (summary.blank === true) return false
  if (summary.origin === 'subagent') return false
  return true
}

/**
 * Build the card rows.
 * @param state - Session list state ({ ids, byId }).
 * @param statuses - Session status map keyed by Session id.
 * @param options.cap - how many rows to return; defaults to every row.
 * @param options.archived - archived Session ids, when the snapshot knows them.
 * @param options.workspaceTitleOf - maps a Session id to its Workspace title.
 * @returns the visible rows plus the complete count before the cap.
 */
export function inWorkRows(state, statuses, options = {}) {
  const cap = options.cap ?? Number.POSITIVE_INFINITY
  const archived = options.archived
  const workspaceTitleOf = options.workspaceTitleOf
  const byId = state?.byId ?? {}
  const rows = []

  for (const id of state?.ids ?? []) {
    const summary = byId[id]
    if (!eligible(summary)) continue
    if (archived !== undefined && archived.has(id)) continue
    const reason = reasonOf(statuses?.get?.(id))
    if (reason === undefined) continue
    rows.push({
      sessionId: id,
      title: summary.displayTitle ?? summary.title ?? id,
      reason,
      workspaceTitle: workspaceTitleOf?.(id) ?? '',
      updatedAt: summary.updatedAt ?? 0,
    })
  }

  rows.sort((a, b) => {
    const byReason = REASONS.indexOf(a.reason) - REASONS.indexOf(b.reason)
    if (byReason !== 0) return byReason
    if (a.updatedAt !== b.updatedAt) return b.updatedAt - a.updatedAt
    return a.sessionId < b.sessionId ? -1 : 1
  })

  return { rows: rows.slice(0, cap), total: rows.length }
}

/**
 * Whether two results would draw the same card. The status snapshot changes on
 * every streamed fact, so the component keeps the previous object whenever the
 * visible rows are unchanged.
 * @param a - earlier result.
 * @param b - result computed this render.
 * @returns true when nothing visible changed.
 */
export function sameRows(a, b) {
  if (a === b) return true
  if (a === undefined || b === undefined) return false
  if (a.rows.length !== b.rows.length || a.total !== b.total) return false
  for (let index = 0; index < a.rows.length; index++) {
    const left = a.rows[index]
    const right = b.rows[index]
    if (left.sessionId !== right.sessionId) return false
    if (left.reason !== right.reason) return false
    if (left.updatedAt !== right.updatedAt) return false
    if (left.title !== right.title) return false
    if (left.workspaceTitle !== right.workspaceTitle) return false
  }
  return true
}

/**
 * Resolve a Workspace title for a Session directory.
 * @param snapshot - Workspace snapshot with registered items.
 * @returns a function from a Session cwd to the owning Workspace title, or the
 *          directory's own basename when no Workspace covers it.
 */
export function workspaceTitleResolver(snapshot) {
  const roots = []
  for (const item of snapshot?.items ?? []) {
    if (typeof item?.path !== 'string' || item.path === '') continue
    const title = item.title ?? item.displayTitle ?? basename(item.path)
    if (typeof title !== 'string' || title === '') continue
    roots.push([normalize(item.path), title])
  }
  roots.sort((left, right) => right[0].length - left[0].length)
  return cwd => {
    if (typeof cwd !== 'string' || cwd === '') return ''
    const path = normalize(cwd)
    for (const [root, title] of roots) {
      if (path === root || path.startsWith(root.endsWith('/') ? root : `${root}/`)) return title
    }
    return basename(cwd)
  }
}

/** Compare paths the way the Host does on Windows: separators and case folded. */
function normalize(path) {
  return path.replace(/\\/g, '/').toLowerCase()
}

/** Last path segment of a directory. */
function basename(path) {
  const cut = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))
  return cut < 0 ? path : path.slice(cut + 1)
}
