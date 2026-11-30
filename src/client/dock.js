/**
 * The in-work dock: a launcher pinned to the bottom-right corner of the frame
 * and the panel it opens, mounted into `shell.overlay`.
 *
 * The overlay slot is a click-through layer above every column, outside their
 * scroll containers, so the dock survives scrolling and never covers the chat
 * it is not asked to cover. Because the frame has stacking contexts the dock
 * cannot out-stack from inside the page, it promotes itself to the browser's
 * top layer with the popover API: `popover="manual"` plus `showPopover()`.
 * `manual` keeps the element under our control (auto would close it on the
 * first outside click, and we still need the launcher to work), and the top
 * layer is what makes a corner-docked panel stay above dialogs and drawers.
 *
 * What the dock shows comes from the standard snapshot hooks every slot
 * occupant receives (`useSessions`, `useWorkspaces`, `useSessionStatus`), so the
 * plugin subscribes to published facts instead of copying them. Only one action
 * is injected: opening a Session. When no Session is in work the dock renders
 * nothing at all, leaving the corner free.
 */
import { createElement as h, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { inWorkRows, sameRows, workspaceTitleResolver } from './in-work.js'

/** Panel element id, referenced by the launcher's `aria-controls`. */
const PANEL_ID = 'dsh-session-in-work-panel'
/** How long a failed open notice stays on the panel. */
const FAILURE_MS = 3000

/** Empty snapshots for a host that does not publish a hook this dock reads. */
const NO_SESSIONS = { ids: [], byId: {} }
const NO_STATUSES = new Map()
const NO_WORKSPACES = { items: [] }

const REASON_KEY = { awaiting: 'reasonAwaiting', running: 'reasonRunning', unread: 'reasonUnread' }
const LEAD_CLASS = { awaiting: 'siw-badge siw-badge-wait', running: 'siw-badge siw-badge-run', unread: 'siw-badge' }

/** A hook that reports "nothing here" when the host supplies no such hook. */
const noHook = fallback => selector => selector(fallback)

/**
 * Keep the previous result while the visible rows are unchanged, so the dock
 * does not re-render on every streamed status fact.
 * @param next - the result computed this render.
 * @returns a referentially stable result.
 */
function useStableResult(next) {
  const held = useRef(next)
  if (!sameRows(held.current, next)) held.current = next
  return held.current
}

/** The launcher glyph: two status dots with their labels, in currentColor. */
function LauncherGlyph() {
  return h('svg', { viewBox: '0 0 20 20', width: 18, height: 18, 'aria-hidden': 'true', focusable: 'false' },
    h('circle', { cx: 4.5, cy: 6.5, r: 2.1 }),
    h('rect', { x: 9, y: 5, width: 8, height: 3, rx: 1.5 }),
    h('circle', { cx: 4.5, cy: 13.5, r: 2.1 }),
    h('rect', { x: 9, y: 12, width: 5.6, height: 3, rx: 1.5 }),
  )
}

/** The collapse cross of the panel header. */
function CloseGlyph() {
  return h('svg', { viewBox: '0 0 16 16', width: 13, height: 13, 'aria-hidden': 'true', focusable: 'false' },
    h('path', {
      d: 'M4 4l8 8M12 4l-8 8',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.6,
      'stroke-linecap': 'round',
    }),
  )
}

/**
 * The dock itself.
 * @param props - the locale seat (`t`), the inject face (`open`), and the
 *                standard snapshot hooks.
 */
export function InWorkDock(props) {
  const { t, open } = props
  const sessions = (props.useSessions ?? noHook(NO_SESSIONS))(state => state)
  const workspaces = (props.useWorkspaces ?? noHook(NO_WORKSPACES))(state => state)
  const statuses = (props.useSessionStatus ?? noHook(NO_STATUSES))(state => state)

  const [expanded, setExpanded] = useState(false)
  const [failed, setFailed] = useState(false)

  const rootRef = useRef(null)
  const launcherRef = useRef(null)
  const panelRef = useRef(null)
  const failureTimer = useRef(undefined)
  const wasExpanded = useRef(false)

  useEffect(() => () => {
    if (failureTimer.current !== undefined) clearTimeout(failureTimer.current)
  }, [])

  const titleOf = workspaceTitleResolver(workspaces)
  const archived = new Set(workspaces?.archivedSessionIds ?? [])
  const result = useStableResult(inWorkRows(sessions, statuses, {
    archived,
    workspaceTitleOf: id => titleOf(sessions?.byId?.[id]?.cwd),
  }))
  const visible = result.total > 0

  /** `popover` is in Chromium since 114; the dock still works without it. */
  const topLayer = typeof HTMLElement !== 'undefined'
    && typeof HTMLElement.prototype.showPopover === 'function'

  // Promote to the top layer while the dock is on screen. Both calls are
  // idempotent, and hiding on the way out keeps the layer stack clean.
  useLayoutEffect(() => {
    const node = rootRef.current
    if (!topLayer || !visible || node === null) return undefined
    node.showPopover()
    return () => { if (node.matches(':popover-open')) node.hidePopover() }
  }, [topLayer, visible])

  // While the panel is open: hand it the focus, close on Escape or on a click
  // outside the dock, and give the focus back to the launcher when it closes.
  useEffect(() => {
    if (!expanded) {
      if (wasExpanded.current) {
        wasExpanded.current = false
        launcherRef.current?.focus({ preventScroll: true })
      }
      return undefined
    }
    wasExpanded.current = true
    panelRef.current?.focus({ preventScroll: true })
    const onPointerDown = event => {
      if (rootRef.current?.contains(event.target) === true) return
      setExpanded(false)
    }
    const onKeyDown = event => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      event.stopPropagation()
      setExpanded(false)
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [expanded])

  if (!visible) return null

  const openRow = sessionId => {
    try {
      open(sessionId)
      setExpanded(false)
    } catch {
      setFailed(true)
      if (failureTimer.current !== undefined) clearTimeout(failureTimer.current)
      failureTimer.current = setTimeout(() => { setFailed(false) }, FAILURE_MS)
    }
  }

  const launcherLabel = t('launcherLabel', { n: result.total })
  const lead = result.rows[0]?.reason ?? 'unread'

  return h('div', {
    ref: rootRef,
    className: expanded ? 'siw-dock siw-dock-open' : 'siw-dock',
    popover: topLayer ? 'manual' : undefined,
  },
    expanded
      ? h('section', {
        id: PANEL_ID,
        ref: panelRef,
        tabIndex: -1,
        className: 'siw-panel',
        role: 'dialog',
        'aria-label': t('title'),
      },
        h('header', { className: 'siw-panel-head' },
          h('span', { className: 'siw-panel-title' }, t('title')),
          h('span', { className: 'siw-count' }, String(result.total)),
          h('button', {
            type: 'button',
            className: 'siw-close',
            title: t('collapse'),
            'aria-label': t('collapse'),
            onClick: () => { setExpanded(false) },
          }, h(CloseGlyph)),
        ),
        h('div', { className: 'siw-panel-body' },
          result.rows.map(row => h(Row, { key: row.sessionId, row, t, onOpen: openRow })),
        ),
        failed ? h('p', { className: 'siw-error', role: 'status' }, t('openFailed')) : null,
      )
      : null,
    h('button', {
      ref: launcherRef,
      type: 'button',
      className: 'siw-launcher',
      title: launcherLabel,
      'aria-label': launcherLabel,
      'aria-expanded': expanded,
      'aria-haspopup': 'dialog',
      'aria-controls': expanded ? PANEL_ID : undefined,
      onClick: () => { setExpanded(!expanded) },
    },
      h(LauncherGlyph),
      h('span', { className: LEAD_CLASS[lead], 'aria-hidden': 'true' }, String(result.total)),
    ),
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
    h('span', { className: `siw-dot ${row.reason === 'running' ? 'siw-dot-running' : row.reason === 'awaiting' ? 'siw-dot-awaiting' : ''}`.trim(), 'aria-hidden': 'true' }),
    h('span', { className: 'siw-text' },
      h('span', { className: 'siw-row-title' }, row.title),
      h('span', { className: 'siw-row-meta' }, meta),
    ),
  )
}
