/**
 * The in-work card rendered into `sidebar.footer.action`.
 *
 * It reads the three snapshots every slot occupant already receives as standard
 * props — the Session list, the Workspace list, and the Session status table —
 * and draws only Sessions that are running, awaiting a reply, or finished unread.
 * When none qualify it returns null, so the foot of the sidebar keeps its space
 * for the other actions.
 */
import { createElement as h, useEffect, useRef, useState } from 'react'
import { inWorkRows, sameRows, workspaceTitleResolver } from './in-work.js'

/** Rows shown while the card is folded. */
const FOLDED_ROWS = 5
/** Rows shown once the operator unfolds the card. */
const UNFOLDED_ROWS = 12
/** How long a failed open notice stays on the card. */
const FAILURE_MS = 3000

/** Empty snapshots for a host that does not publish a hook this card reads. */
const NO_SESSIONS = { ids: [], byId: {} }
const NO_STATUSES = new Map()
const NO_WORKSPACES = { items: [] }

const REASON_KEY = { awaiting: 'reasonAwaiting', running: 'reasonRunning', unread: 'reasonUnread' }
const REASON_CLASS = { awaiting: 'siw-dot siw-dot-awaiting', running: 'siw-dot siw-dot-running', unread: 'siw-dot' }

/** A hook that reports "nothing here" when the host supplies no such hook. */
const noHook = fallback => selector => selector(fallback)

/**
 * Keep the previous result while the visible rows are unchanged, so the card
 * does not re-render on every streamed status fact.
 * @param next - the result computed this render.
 * @returns a referentially stable result.
 */
function useStableResult(next) {
  const held = useRef(next)
  if (!sameRows(held.current, next)) held.current = next
  return held.current
}

/**
 * The card itself.
 * @param props - slot owner props (`wide`), the locale seat (`t`), the inject
 *                face (`open`, `toggleSidebar`), and the standard snapshot hooks.
 */
export function InWorkCard(props) {
  const { wide, t, open, toggleSidebar } = props
  const sessions = (props.useSessions ?? noHook(NO_SESSIONS))(state => state)
  const workspaces = (props.useWorkspaces ?? noHook(NO_WORKSPACES))(state => state)
  const statuses = (props.useSessionStatus ?? noHook(NO_STATUSES))(state => state)

  const [unfolded, setUnfolded] = useState(false)
  const [failed, setFailed] = useState(false)
  const failureTimer = useRef(undefined)
  useEffect(() => () => {
    if (failureTimer.current !== undefined) clearTimeout(failureTimer.current)
  }, [])

  const titleOf = workspaceTitleResolver(workspaces)
  const archived = new Set(workspaces?.archivedSessionIds ?? [])
  const cap = wide === false ? 0 : unfolded ? UNFOLDED_ROWS : FOLDED_ROWS
  const result = useStableResult(inWorkRows(sessions, statuses, {
    cap,
    archived,
    workspaceTitleOf: id => titleOf(sessions?.byId?.[id]?.cwd),
  }))

  if (result.total === 0) return null

  const openRow = sessionId => {
    try {
      open(sessionId)
    } catch {
      setFailed(true)
      if (failureTimer.current !== undefined) clearTimeout(failureTimer.current)
      failureTimer.current = setTimeout(() => { setFailed(false) }, FAILURE_MS)
    }
  }

  if (wide === false) {
    const label = t('railLabel', { n: result.total })
    return h('button', {
      type: 'button',
      className: 'siw-rail',
      title: label,
      'aria-label': label,
      onClick: () => { toggleSidebar() },
    }, h('span', { className: 'siw-rail-count' }, String(result.total)))
  }

  const hidden = result.total - result.rows.length
  return h('section', { className: 'siw', 'aria-label': t('ariaLabel') },
    h('div', { className: 'siw-head' },
      h('span', { className: 'siw-title' }, t('title')),
      h('span', { className: 'siw-count' }, String(result.total)),
    ),
    h('div', { className: 'siw-rows' },
      result.rows.map(row => h(Row, { key: row.sessionId, row, t, onOpen: openRow })),
    ),
    hidden > 0 || unfolded
      ? h('button', {
        type: 'button',
        className: 'siw-more',
        onClick: () => { setUnfolded(!unfolded) },
      }, unfolded ? t('less') : t('more', { n: hidden }))
      : null,
    failed ? h('div', { className: 'siw-error', role: 'status' }, t('openFailed')) : null,
  )
}

/**
 * One Session row: reason dot, title, and the reason plus its Workspace.
 * @param props.row - one entry from `inWorkRows`.
 * @param props.t - the locale translate function.
 * @param props.onOpen - opens the Session.
 */
function Row({ row, t, onOpen }) {
  const meta = row.workspaceTitle === ''
    ? t(REASON_KEY[row.reason])
    : `${t(REASON_KEY[row.reason])} · ${row.workspaceTitle}`
  return h('button', {
    type: 'button',
    className: 'siw-row',
    title: `${row.title} — ${meta}`,
    onClick: () => { onOpen(row.sessionId) },
  },
    h('span', { className: REASON_CLASS[row.reason], 'aria-hidden': 'true' }),
    h('span', { className: 'siw-text' },
      h('span', { className: 'siw-row-title' }, row.title),
      h('span', { className: 'siw-row-meta' }, meta),
    ),
  )
}
