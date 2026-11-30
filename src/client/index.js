/**
 * Client half of dsh-session-in-work.
 *
 * The dock claims one entry in `shell.overlay`, the frame-wide layer above every
 * column and outside their scroll containers. That slot is deliberately generic
 * — a badge, a toast stack or a status pill all belong there — and it is
 * click-through, so an occupant never blocks the app underneath unless it opts
 * back into pointer events. The dock uses a fresh id, which adds it beside the
 * shipped entries instead of replacing one.
 *
 * What the dock shows comes from the standard snapshot hooks every slot
 * occupant receives (`useSessions`, `useWorkspaces`, `useSessionStatus`), so the
 * plugin subscribes to published facts instead of copying them. Only one action
 * is injected: opening a Session.
 */
import { InWorkDock } from './dock.js'
import { injectStyles } from './styles.js'
import { en, ru } from './locales.js'

/** Dictionary namespace owned by this plugin. */
const NS = 'sessionInWork'

/** Services this half reads. */
export const inject = ['slots', 'sessions', 'uiWorkspace', 'locale']

/**
 * Register the dock once the frame overlay slot is on the ledger.
 * @param ctx - client root context.
 */
export function apply(ctx) {
  ctx.effect(() => injectStyles(), 'dsh-session-in-work: styles')
  ctx.effect(() => ctx.locale.register(NS, { ru, en }), 'dsh-session-in-work: dictionaries')
  const t = ctx.locale.bind(NS)

  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'session-in-work',
    // Above the shipped toasts and menus, out of their way.
    order: 20,
    // The owner projects this where it needs a name for the entry; a thunk keeps
    // it following the active locale without re-registering.
    label: () => t('title'),
    locale: NS,
    registrant: 'dsh-session-in-work',
    inject: () => ({
      // The same navigator the shipped browser uses: it retains the Session and
      // switches the main view. The Sessions service has no `open` of its own.
      open: sessionId => { ctx.uiWorkspace.openSession(sessionId) },
    }),
  }, InWorkDock))
}
