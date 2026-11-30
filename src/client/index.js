/**
 * Client half of dsh-session-in-work.
 *
 * The card claims one row in `sidebar.footer.action`, the sidebar's foot stack
 * above Settings. That slot takes a list entry, gives every occupant only
 * `{ wide }`, and wraps nothing: the card owns its markup and disappears
 * entirely when no Session is in work.
 *
 * What the card shows comes from the standard snapshot hooks every slot
 * occupant receives (`useSessions`, `useWorkspaces`, `useSessionStatus`), so the
 * plugin subscribes to published facts instead of copying them. Only the two
 * actions are injected: opening a Session and expanding a collapsed sidebar.
 */
import { InWorkCard } from './card.js'
import { injectStyles } from './styles.js'
import { en, ru } from './locales.js'

/** Dictionary namespace owned by this plugin. */
const NS = 'sessionInWork'

/** Services this half reads. */
export const inject = ['slots', 'sessions', 'uiWorkspace', 'locale', 'layout']

/**
 * Register the card once the sidebar's foot slot is on the ledger.
 * @param ctx - client root context.
 */
export function apply(ctx) {
  ctx.effect(() => injectStyles(), 'dsh-session-in-work: styles')
  ctx.effect(() => ctx.locale.register(NS, { ru, en }), 'dsh-session-in-work: dictionaries')
  const t = ctx.locale.bind(NS)

  ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
    name: 'sidebar.footer.action',
    id: 'session-in-work',
    // First in the foot stack, above the cost meter and the other foot actions.
    order: -10,
    // The owner projects this where it needs a name for the row; a thunk keeps
    // it following the active locale without re-registering.
    label: () => t('title'),
    locale: NS,
    registrant: 'dsh-session-in-work',
    inject: () => ({
      // The same navigator the shipped browser uses: it retains the Session and
      // switches the main view. The Sessions service has no `open` of its own.
      open: sessionId => { ctx.uiWorkspace.openSession(sessionId) },
      toggleSidebar: () => { ctx.layout.toggleSidebar() },
    }),
  }, InWorkCard))
}
